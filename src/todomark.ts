/**
 * A to-do's tick-box on its source note: find it, draw/erase the ✓ (dashboard →
 * note), and read whether it's ticked (note → dashboard). Together these give a
 * two-way sync: tick in either place and both agree, with the NOTE as the source
 * of truth whenever its box is findable.
 *
 * How the mark is identified. Element `uuid` looked like the obvious handle, but a
 * device run showed the firmware re-generates every uuid on each read (the same
 * eight geometries came back with eight different uuids five times running), so it
 * identifies nothing across calls. So the capture WRITES its own handle instead: a
 * small "#N" label beside the tick-box. A text box can be read back by its own
 * text, which is an exact match rather than a guess at a shape, and it survives a
 * move. The square itself is then simply the one nearest that label.
 *
 * Reading the ticked state (readMarkTicked): a box counts as checked when it holds
 * either our own drawn ✓ (a straight-line geometry inside it) or hand-drawn ink (a
 * pen stroke with points inside it). The box outline is a GEO_polygon and its
 * "raised-button" shadow lines sit outside the square, so neither is mistaken for
 * a check. Stroke points are EMR (rotated); we convert them with the page size.
 */
import {NativeModules} from 'react-native';
import {PluginCommAPI, PluginFileAPI} from 'sn-plugin-lib';

import {Clip} from './clips';
import {resolveClipTarget} from './notepage';
import {recycleAll, unwrap} from './starText';

const {DashboardNative} = NativeModules;

/** The tick-box: TODO_BOX_SIDE in index.js is 34 now and was 44 before 1.3.6. Any square
 *  from 28 to 56 page pixels counts (the old check took 32–56), so boxes on notes from
 *  either size are still found; the nearest one to the "#N" label is the to-do's. */
const isBoxSize = (b: Box) => {
  const w = b.x2 - b.x1;
  const h = b.y2 - b.y1;
  return w >= 28 && w <= 56 && h >= 28 && h <= 56 && Math.abs(w - h) <= 6;
};

function mlog(m: string): void {
  try {
    DashboardNative?.appendLog?.('[mark] ' + m).catch(() => {});
  } catch {}
}

export type Box = {x1: number; y1: number; x2: number; y2: number};

function boxOfPoints(points: any[]): Box | null {
  let x1 = Infinity;
  let y1 = Infinity;
  let x2 = -Infinity;
  let y2 = -Infinity;
  for (const p of points ?? []) {
    if (!p || typeof p.x !== 'number') continue;
    if (p.x < x1) x1 = p.x;
    if (p.y < y1) y1 = p.y;
    if (p.x > x2) x2 = p.x;
    if (p.y > y2) y2 = p.y;
  }
  return isFinite(x1) ? {x1, y1, x2, y2} : null;
}

const centre = (b: Box) => ({x: (b.x1 + b.x2) / 2, y: (b.y1 + b.y2) / 2});

/** Find the "#N" mark and its box in an ALREADY-fetched element list, so a caller
 *  that also inspects the box reuses one getElements. null if not there. Reads
 *  each geometry's points ROBUSTLY (array OR accessor): a plain for..of over an
 *  accessor yields nothing, which would silently drop the real box and pick a
 *  wrong 44px square elsewhere on the page. */
async function findBoxInEls(els: any[], markNum: number): Promise<Box | null> {
  const tag = `#${markNum}`;
  const label = els.find(e => e && (e.type === 500 || e.type === 501 || e.type === 502) && e.textBox && (e.textBox.textContentFull ?? '').trim() === tag);
  if (!label) return null;
  const lr = label.textBox.textRect;
  const anchorPt = {x: lr.left, y: (lr.top + lr.bottom) / 2};
  const cands: Box[] = [];
  for (const e of els) {
    if (!e || e.type !== 700) continue;
    const pts = await samplePoints(e.geometry?.points, 64);
    const b = boxOfPoints(pts);
    if (b && isBoxSize(b)) cands.push(b);
  }
  if (!cands.length) return null;
  cands.sort((a, b) => {
    const ca = centre(a);
    const cb = centre(b);
    return Math.hypot(ca.x - anchorPt.x, ca.y - anchorPt.y) - Math.hypot(cb.x - anchorPt.x, cb.y - anchorPt.y);
  });
  return cands[0];
}

/** Find the "#N" mark and its box on ONE specific page. null if not there. */
async function findMarkOnPage(path: string, page: number, markNum: number): Promise<Box | null> {
  const els: any[] = unwrap<any[]>(await PluginFileAPI.getElements(page, path)) ?? [];
  try {
    return await findBoxInEls(els, markNum);
  } finally {
    await recycleAll(els);
  }
}

/** Sample up to `cap` points from a geometry/stroke point container, which the
 *  firmware exposes EITHER as a plain array OR as a lazy ElementDataAccessor
 *  (size()/getRange()). Old notes mix both, so we must not assume `.some`/`.map`
 *  exist on it — that was crashing the read with "undefined is not a function". */
async function samplePoints(container: any, cap: number): Promise<any[]> {
  try {
    if (!container) return [];
    if (Array.isArray(container)) return container.slice(0, cap);
    if (typeof container.size === 'function' && typeof container.getRange === 'function') {
      const n = await container.size();
      if (!n) return [];
      return (await container.getRange(0, Math.min(n, cap))) ?? [];
    }
  } catch {
    /* fall through */
  }
  return [];
}

/** Inspect a box: does it hold OUR drawn ✓ (a straight-line geometry inside), and
 *  which pen strokes (type 0) form a hand-drawn check inside it (their numInPage,
 *  for normalisation)? The stroke pass reads points off EVERY stroke on the page
 *  (two native calls each) so it runs ONLY when a pageSize is given (the caller
 *  passes one only for the note being viewed, on an explicit refresh). Strokes are
 *  EMR — rotated 90° (element x = vertical, y = horizontal) with the horizontal axis
 *  flipped — and the EMR extent is carried per-element as maxX/maxY; converting with
 *  THOSE (not PointUtils' 8.45 assumption) stays correct on non-standard pages. */
async function inspectBox(els: any[], box: Box, pageSize: any): Promise<{ourCheck: boolean; handNums: number[]}> {
  const inset = 4;
  const inside = (x: number, y: number) => x > box.x1 + inset && x < box.x2 - inset && y > box.y1 + inset && y < box.y2 - inset;
  let ourCheck = false;
  for (const e of els) {
    if (!e || e.type !== 700 || e.geometry?.type !== 'straightLine') continue;
    const pts = await samplePoints(e.geometry.points, 16);
    if (pts.some((p: any) => p && inside(p.x, p.y))) {
      ourCheck = true;
      break;
    }
  }
  const handNums: number[] = [];
  const W = pageSize?.width || 0;
  const H = pageSize?.height || 0;
  if (W && H) {
    for (const e of els) {
      if (!e || e.type !== 0 || typeof e.numInPage !== 'number') continue;
      const maxX = e.maxX || 0;
      const maxY = e.maxY || 0;
      if (!maxX || !maxY) continue;
      const pts = await samplePoints(e.stroke?.points, 24);
      if (!pts.length) continue;
      let hitn = 0;
      for (const p of pts) {
        const px = W - (p.y / maxY) * W;
        const py = (p.x / maxX) * H;
        if (inside(px, py)) hitn++;
      }
      // A check drawn inside this tiny box has MOST of its points inside; a stroke
      // merely passing nearby has few → require a majority so normalisation never
      // deletes adjacent handwriting.
      if (hitn >= 2 && hitn * 2 >= pts.length) handNums.push(e.numInPage);
    }
  }
  return {ourCheck, handNums};
}

/** Page size in pixels, preferring the UNGATED getPageDisplaySize for the current
 *  file (getPageSize is FILE:READ-gated on Chauvet 3.29.43+ and can silently return
 *  an unusable size — which breaks the EMR→pixel conversion for hand-ink). Page
 *  sizes are uniform within a note, so the displayed page's size stands in. */
async function pageSizeOf(path: string, page: number): Promise<any> {
  try {
    const cur = unwrap<string>(await PluginCommAPI.getCurrentFilePath().catch(() => ''));
    const gpds = (PluginCommAPI as any).getPageDisplaySize;
    if (cur === path && typeof gpds === 'function') {
      const d = unwrap<any>(await gpds.call(PluginCommAPI).catch(() => null));
      if (d && d.width && d.height) return d;
    }
  } catch {
    /* fall through to the gated call */
  }
  return unwrap<any>(await PluginFileAPI.getPageSize(path, page));
}

/**
 * DIRECTION 2 (note → dashboard), on an explicit refresh: is the to-do's box
 * checked, and if the user checked it BY HAND, replace that ink with our own ✓ so
 * the dashboard can later untick it (erasing hand ink is otherwise impossible, so
 * the to-do would keep re-checking itself). The erase+redraw runs ONLY when the box
 * is on the currently-viewed page, where insertGeometry places the ✓ correctly and
 * the hand ink can be hit-tested reliably. Additive by design: it reports
 * ticked:true when checked, never asks the caller to untick. found:false when the
 * box isn't on the expected page. The per-stroke scan is why this is refresh-only,
 * not run on every open.
 */
export async function normalizeTodoMark(clip: Clip, currentPath: string): Promise<{found: boolean; ticked: boolean}> {
  if (typeof clip.markNum !== 'number') return {found: false, ticked: false};
  try {
    const t = await resolveClipTarget(clip.sourcePath, clip.sourcePageId, clip.sourcePage);
    const onCurrent = t.path === currentPath;
    const els: any[] = unwrap<any[]>(await PluginFileAPI.getElements(t.page, t.path)) ?? [];
    try {
      const box = await findBoxInEls(els, clip.markNum);
      if (!box) return {found: false, ticked: false};
      const size = onCurrent ? await pageSizeOf(t.path, t.page) : null; // stroke scan only on the open note
      const {ourCheck, handNums} = await inspectBox(els, box, size);
      if (ourCheck) return {found: true, ticked: true};
      if (onCurrent && handNums.length) {
        // Normalise the hand check: delete the ink, draw our own ✓ (erasable later).
        await PluginFileAPI.deleteElements(t.path, t.page, handNums.slice().sort((a, b) => b - a)).catch(() => {});
        const drawn = await drawCheckInBox(t.path, t.page, box, true);
        mlog(`${clip.id}: normalised hand-check (${handNums.length} stroke(s) → ✓) drawn=${drawn}`);
        return {found: true, ticked: true};
      }
      return {found: true, ticked: false};
    } finally {
      await recycleAll(els);
    }
  } catch (e: any) {
    mlog(`${clip.id}: normalizeTodoMark failed: ${e && e.message}`);
    return {found: false, ticked: false};
  }
}

/** Fast path: the mark on the to-do's recorded source page (follows the page via
 *  PAGEID across reorder / cross-note page move). null if not there. */
export async function findTodoBox(clip: Clip): Promise<{path: string; page: number; box: Box} | null> {
  if (typeof clip.markNum !== 'number') return null;
  const t = await resolveClipTarget(clip.sourcePath, clip.sourcePageId, clip.sourcePage);
  const box = await findMarkOnPage(t.path, t.page, clip.markNum);
  if (!box) {
    mlog(`${clip.id}: mark "#${clip.markNum}" not on page ${t.page} of ${t.path}`);
    return null;
  }
  return {path: t.path, page: t.page, box};
}

/** DEEP SEARCH: scan every page of the given notes for the mark. Used only on
 *  demand (the mark's box was lasso-cut to another page/note). Returns the hit
 *  plus timing, or null. `should` lets the caller abort between pages. */
export async function deepFindMark(
  clip: Clip,
  paths: string[],
  should?: () => boolean,
  onProgress?: (done: number, total: number, note: string) => void,
): Promise<{path: string; page: number; box: Box; ms: number; scanned: number} | null> {
  const start = Date.now();
  if (typeof clip.markNum !== 'number') return null;
  // Sum page counts first so the progress bar has a real total (getNoteTotalPageNum
  // is one cheap call per note).
  const totals: number[] = [];
  let total = 0;
  for (const path of paths) {
    let t = 0;
    try {
      t = Math.min(unwrap<number>(await PluginFileAPI.getNoteTotalPageNum(path)) ?? 0, 400);
    } catch {
      t = 0;
    }
    totals.push(t);
    total += t;
  }
  onProgress?.(0, total, '');
  let scanned = 0;
  for (let i = 0; i < paths.length; i++) {
    if (should && !should()) break;
    const path = paths[i];
    for (let p = 0; p < totals[i]; p++) {
      if (should && !should()) {
        mlog(`${clip.id}: deep-find CANCELLED after ${scanned} pages, ${Date.now() - start}ms`);
        return null;
      }
      scanned++;
      let box: Box | null = null;
      try {
        box = await findMarkOnPage(path, p, clip.markNum);
      } catch {
        /* skip page */
      }
      // Report progress every 10 pages (or when the note changes): a setState per
      // page forces an e-ink re-render each time, which dominated the scan cost.
      if (scanned % 10 === 0 || p === 0) onProgress?.(scanned, total, path);
      if (box) {
        const ms = Date.now() - start;
        mlog(`${clip.id}: deep-find HIT on ${path} p${p} after ${scanned} pages, ${ms}ms`);
        return {path, page: p, box, ms, scanned};
      }
    }
  }
  mlog(`${clip.id}: deep-find MISS over ${scanned} pages in ${paths.length} note(s), ${Date.now() - start}ms`);
  return null;
}

/**
 * Draw the ✓ (two straight lines) inside a box on a given file+page.
 * `onCurrentPage`: the box is on the note's currently-displayed page, so we can
 * use PluginCommAPI.insertGeometry — the SAME pixel-coordinate API the capture
 * used to draw the box, which places correctly on ANY page size. The file-level
 * insertElements path (used when the target page isn't displayed) mis-scales the
 * coordinates on non-standard page sizes, so it stays a best-effort fallback.
 */
export async function drawCheckInBox(path: string, page: number, box: Box, onCurrentPage = false): Promise<boolean> {
  const w = box.x2 - box.x1;
  const h = box.y2 - box.y1;
  const pts = [
    [box.x1 + w * 0.2, box.y1 + h * 0.55],
    [box.x1 + w * 0.42, box.y1 + h * 0.8],
    [box.x1 + w * 0.82, box.y1 + h * 0.2],
  ];
  const line = onCurrentPage
    ? (a: number, b: number, c: number, d: number) => insertGeoLineHere(a, b, c, d)
    : (a: number, b: number, c: number, d: number) => insertGeoLine(path, page, a, b, c, d);
  const ok1 = await line(pts[0][0], pts[0][1], pts[1][0], pts[1][1]);
  const ok2 = await line(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  return ok1 && ok2; // both strokes, or it's only half a tick
}

/**
 * DIRECTION 1 (dashboard → note): draw a check inside the to-do's box on its
 * source note (NOT the open note) via insertElements. Returns true if drawn.
 */
export async function writeTodoCheck(clip: Clip): Promise<boolean> {
  try {
    const found = await findTodoBox(clip);
    if (!found) {
      mlog(`${clip.id}: cannot tick on note (box not found)`);
      return false;
    }
    const {path, page, box} = found;
    // Prefer insertGeometry (page-size-correct pixels) when the box is on the
    // note's displayed page — the common case when ticking from the dashboard.
    const curPath = unwrap<string>(await PluginCommAPI.getCurrentFilePath().catch(() => '')) ?? '';
    const curPage = unwrap<number>(await PluginCommAPI.getCurrentPageNum().catch(() => -1)) ?? -1;
    const onCurrent = curPath === path && curPage === page;
    const ok = await drawCheckInBox(path, page, box, onCurrent);
    mlog(`${clip.id}: tick on note page ${page} (${onCurrent ? 'insertGeometry' : 'insertElements'}): ok=${ok} box=[${Math.round(box.x1)},${Math.round(box.y1)},${Math.round(box.x2)},${Math.round(box.y2)}]`);
    return ok;
  } catch (e: any) {
    mlog(`${clip.id}: writeTodoCheck failed: ${e && e.message}`);
    return false;
  }
}

/**
 * DIRECTION 1 (un-tick): remove the check from the to-do's box on its note.
 * Deletes the straight-line geometries whose BOTH endpoints sit inside the box;
 * the box outline and its shadow sit on/outside the border, so they're left.
 */
/** Erase the ✓ (straight lines whose both endpoints are inside the box) at a
 *  known box on a file+page. Leaves the box outline and its shadow (on/outside
 *  the border). Returns true if the delete succeeded or there was nothing to erase. */
export async function eraseCheckInBox(path: string, page: number, box: Box): Promise<boolean> {
  const els: any[] = unwrap<any[]>(await PluginFileAPI.getElements(page, path)) ?? [];
  try {
    const inset = 3;
    const inside = (pt: any) => pt && pt.x > box.x1 + inset && pt.x < box.x2 - inset && pt.y > box.y1 + inset && pt.y < box.y2 - inset;
    const nums: number[] = [];
    for (const e of els) {
      if (!e || e.type !== 700 || e.geometry?.type !== 'straightLine' || typeof e.numInPage !== 'number') continue;
      const pts = await samplePoints(e.geometry.points, 8); // array OR accessor (see samplePoints)
      if (pts.length >= 2 && pts.every(inside)) nums.push(e.numInPage);
    }
    if (!nums.length) return true; // nothing drawn — not a failure
    nums.sort((a, b) => b - a); // delete highest index first
    const r: any = await PluginFileAPI.deleteElements(path, page, nums);
    return r === true || !!(r && r.success);
  } finally {
    await recycleAll(els);
  }
}

export async function clearTodoCheck(clip: Clip): Promise<boolean> {
  try {
    const found = await findTodoBox(clip);
    if (!found) {
      mlog(`${clip.id}: cannot un-tick (box not found)`);
      return false;
    }
    const ok = await eraseCheckInBox(found.path, found.page, found.box);
    mlog(`${clip.id}: un-tick on page ${found.page} ok=${ok}`);
    return ok;
  } catch (e: any) {
    mlog(`${clip.id}: clearTodoCheck failed: ${e && e.message}`);
    return false;
  }
}

/**
 * Remove everything SuperHubOne drew on the note for a clip or to-do, when it is
 * deleted (12 Dec 2026: a deleted to-do left its box, "#N" and underline
 * behind, which looked like a to-do that was still there). For a to-do that is the
 * "#N" label, its tick-box, the box's two shadow lines, any ✓ we drew in it and the
 * line under the writing; for a framed clip, the frame. Only on the clip's own page
 * (one getElements, no deep scan); anything not found there is left alone, and the
 * handwriting itself is never touched.
 */
/** Take a clip's marks off its note. Returns true when nothing of the "#N" label is
 *  left to clash with a new to-do (removed, or there was none); false when the label
 *  could not be found or removed, so the caller keeps its number out of use. */
export async function removeClipMarks(clip: Clip): Promise<boolean> {
  const hasMark = typeof clip.markNum === 'number';
  const frame = clip.frameRect ?? (!hasMark ? clip.boxRect : undefined);
  if (!hasMark && !frame) return true;
  try {
    const t = await resolveClipTarget(clip.sourcePath, clip.sourcePageId, clip.sourcePage);
    if (!/\.note$/i.test(t.path) || t.page < 0) return !hasMark;
    const els: any[] = unwrap<any[]>(await PluginFileAPI.getElements(t.page, t.path)) ?? [];
    try {
      const nums = [...(hasMark ? await todoMarkElements(els, clip) : []), ...(frame ? await frameElements(els, frame) : [])];
      if (!nums.length) {
        mlog(`${clip.id}: remove marks — nothing found on page ${t.page}`);
        return !hasMark;
      }
      const sorted = [...new Set(nums)].sort((a, b) => b - a); // highest index first
      const r: any = await PluginFileAPI.deleteElements(t.path, t.page, sorted);
      const ok = r === true || !!(r && r.success);
      mlog(`${clip.id}: removed ${sorted.length} mark element(s) ok=${ok}`);
      return ok;
    } finally {
      await recycleAll(els);
    }
  } catch (e: any) {
    mlog(`${clip.id}: removeClipMarks failed: ${e && e.message}`);
    return !hasMark;
  }
}

/** The "#N" numbers already written on a note page (so a new to-do never repeats one). */
export async function labelNumsOnPage(path: string, page: number): Promise<Set<number>> {
  const out = new Set<number>();
  try {
    const els: any[] = unwrap<any[]>(await PluginFileAPI.getElements(page, path)) ?? [];
    try {
      for (const e of els) {
        const m = e && (e.type === 500 || e.type === 501 || e.type === 502) && e.textBox && /^#(\d+)$/.exec((e.textBox.textContentFull ?? '').trim());
        if (m) out.add(Number(m[1]));
      }
    } finally {
      await recycleAll(els);
    }
  } catch {
    /* unknown: the other checks still apply */
  }
  return out;
}

type Line = {num: number; x1: number; y1: number; x2: number; y2: number; w?: number};

async function straightLines(els: any[]): Promise<Line[]> {
  const out: Line[] = [];
  for (const e of els) {
    if (!e || e.type !== 700 || e.geometry?.type !== 'straightLine' || typeof e.numInPage !== 'number') continue;
    const pts = await samplePoints(e.geometry.points, 8);
    if (pts.length < 2) continue;
    const a = pts[0];
    const b = pts[pts.length - 1];
    out.push({num: e.numInPage, x1: Math.min(a.x, b.x), y1: Math.min(a.y, b.y), x2: Math.max(a.x, b.x), y2: Math.max(a.y, b.y), w: typeof e.geometry.penWidth === 'number' ? e.geometry.penWidth : undefined});
  }
  return out;
}

const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

/** The elements of a to-do's mark (see drawTodoMark in index.js for how they are laid out). */
async function todoMarkElements(els: any[], clip: Clip): Promise<number[]> {
  const tag = `#${clip.markNum}`;
  const label = els.find(e => e && (e.type === 500 || e.type === 501 || e.type === 502) && e.textBox && (e.textBox.textContentFull ?? '').trim() === tag);
  if (!label || typeof label.numInPage !== 'number') return [];
  const nums = [label.numInPage];
  const lr = label.textBox.textRect;
  // the tick-box: the 44 px square nearest the label, as findBoxInEls
  let box: Box | null = null;
  let boxNum = -1;
  let best = Infinity;
  for (const e of els) {
    if (!e || e.type !== 700 || e.geometry?.type !== 'GEO_polygon' || typeof e.numInPage !== 'number') continue;
    const b = boxOfPoints(await samplePoints(e.geometry?.points, 64));
    if (!b || !isBoxSize(b)) continue;
    const c = centre(b);
    // ours sits level with its label (a shape of the user's above or below is not it)
    if (Math.abs(c.y - (lr.top + lr.bottom) / 2) > 40) continue;
    const d = Math.hypot(c.x - lr.left, c.y - (lr.top + lr.bottom) / 2);
    if (d < best && d < 160) {
      best = d;
      box = b;
      boxNum = e.numInPage;
    }
  }
  const lines = await straightLines(els);
  if (box) {
    nums.push(boxNum);
    const off = 4;
    const tol = 8;
    for (const l of lines) {
      const shadowRight = near(l.x1, box.x2 + off, tol) && near(l.x2, box.x2 + off, tol) && near(l.y1, box.y1 + off, tol) && near(l.y2, box.y2 + off, tol);
      const shadowBottom = near(l.y1, box.y2 + off, tol) && near(l.y2, box.y2 + off, tol) && near(l.x1, box.x1 + off, tol) && near(l.x2, box.x2 + off, tol);
      const check = l.x1 > box.x1 && l.x2 < box.x2 && l.y1 > box.y1 && l.y2 < box.y2;
      if (shadowRight || shadowBottom || check) nums.push(l.num);
    }
  }
  // the underline: a level line below the box's middle, starting just after the label
  // (mark left of the writing) or ending just before the box (mark after the writing)
  const cy = box ? (box.y1 + box.y2) / 2 : (lr.top + lr.bottom) / 2;
  const u = clip.underline;
  let under: Line | null = null;
  for (const l of lines) {
    if (nums.includes(l.num) || l.y2 - l.y1 > 4 || l.x2 - l.x1 < 30) continue;
    if (u) {
      if (near(l.y1, u.y, 6) && near(l.x1, u.x1, 6) && near(l.x2, u.x2, 6)) under = l;
      continue;
    }
    // No stored underline (a to-do from before 1.3.6): only a line drawn the way ours
    // is (pen width 200) can be it, never one of the user's own lines.
    if (l.w !== 200) continue;
    if (l.y1 <= cy || l.y1 > cy + 400) continue;
    const afterLabel = near(l.x1, lr.right + 12, 40);
    const beforeBox = box ? near(l.x2, box.x1 - 16, 40) : false;
    if ((afterLabel || beforeBox) && (!under || l.y1 < under.y1)) under = l;
  }
  if (under) nums.push(under.num);
  return [...new Set(nums)];
}

/** A framed clip's rectangle: a geometry whose bounds match the frame. */
async function frameElements(els: any[], r: {left: number; top: number; right: number; bottom: number}): Promise<number[]> {
  const tol = 6;
  for (const e of els) {
    if (!e || e.type !== 700 || typeof e.numInPage !== 'number') continue;
    const b = boxOfPoints(await samplePoints(e.geometry?.points, 64));
    if (b && near(b.x1, r.left, tol) && near(b.y1, r.top, tol) && near(b.x2, r.right, tol) && near(b.y2, r.bottom, tol)) return [e.numInPage];
  }
  return [];
}

/** Insert one straight line on the CURRENT page via insertGeometry — pixel coords,
 *  page-size-correct (the same API the capture used for the box). */
async function insertGeoLineHere(x1: number, y1: number, x2: number, y2: number): Promise<boolean> {
  try {
    const r: any = await PluginCommAPI.insertGeometry({
      penColor: 0x00,
      penType: 10,
      penWidth: 300,
      type: 'straightLine',
      points: [
        {x: x1, y: y1},
        {x: x2, y: y2},
      ],
      showLassoAfterInsert: false,
    });
    return r === true || !!(r && r.success);
  } catch (e: any) {
    mlog(`insertGeoLineHere threw: ${e && e.message}`);
    return false;
  }
}

/** Insert one straight-line geometry into an arbitrary file+page. Tries the
 *  createElement→populate→insertElements path and logs the outcome so a first
 *  device run shows whether the element shape is accepted. */
async function insertGeoLine(path: string, page: number, x1: number, y1: number, x2: number, y2: number): Promise<boolean> {
  try {
    const r: any = await PluginCommAPI.createElement(700);
    const el: any = r && r.success ? r.result : null;
    if (!el) {
      mlog('createElement(700) returned nothing');
      return false;
    }
    el.type = 700;
    el.geometry = {
      ...(el.geometry || {}),
      type: 'straightLine',
      penColor: 0x00,
      penType: 10,
      penWidth: 300,
      points: [
        {x: x1, y: y1},
        {x: x2, y: y2},
      ],
    };
    const ins: any = await PluginFileAPI.insertElements(path, page, [el]);
    try {
      el.recycle && el.recycle();
    } catch {}
    if (!(ins && ins.success)) mlog(`insertElements failed${ins && ins.error ? ': ' + ins.error.message : ''}`);
    return !!(ins && ins.success);
  } catch (e: any) {
    mlog(`insertGeoLine threw: ${e && e.message}`);
    return false;
  }
}
