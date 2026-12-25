/**
 * SuperMinimal's home screen: Minimal pared right back, after the reMarkable's home screen.
 *
 * A small bold clock and the date at the top centre, then "Folders" in SHO Serif (Playfair Display, renamed)
 * over up to four rows of six small folder buttons, each a folder icon with its name beside it: black when
 * the folder holds something, white when it is empty, or white with a small serif mark when it opens something
 * other than a folder (folderIcon). A thin rule across the page, then "Last opened" over the
 * most recent pages, five to a row. The rows shown run to the last button that is set up; a slot left empty
 * inside them is a blank space, so the buttons keep the places the user gave them.
 *
 * Sizes are those of the agreed mockup (Manta 960 x 1280 device units, Nomad 702 x 936). Greyscale only.
 * e-ink: the minute tick repaints only the clock; the folders and the pages are memoised.
 */
import React, {memo, useEffect, useState} from 'react';
import {Image, ScrollView, Text, TouchableOpacity, useWindowDimensions, View} from 'react-native';

import type {DockItem} from '../config';
import {listDirCached} from '../dirlist';
import {HeaderIcon} from '../headericon';
import {CONTROLS, DAYS, MONTHS, pressDock, ThumbFace, timeParts, useNow, useRecentThumbs, useRefreshTick} from '../home';
import {openFile} from '../open';
import {noteTitle} from '../scanner';

const FOLDER = {
  full: require('../../assets/looks/superminimal/folder-full.png'),
  empty: require('../../assets/looks/superminimal/folder-empty.png'),
  app: require('../../assets/looks/superminimal/folder-app.png'),
  note: require('../../assets/looks/superminimal/folder-note.png'),
  page: require('../../assets/looks/superminimal/folder-page.png'),
  new: require('../../assets/looks/superminimal/folder-new.png'),
};

/** The folder a button points into, when it has one: its icon is then black or white by what's in it. */
function folderOf(d: DockItem): string | null {
  return d.kind === 'folder' ? d.path : d.kind === 'today' || d.kind === 'newest' ? d.root : null;
}

/** Every button is the same folder: a plain one, black when what it points into holds something and white
 *  when empty, or a white one with a small mark for what it opens (A an app, N a note, S a SuperHubOne page,
 *  + something new). */
export function folderIcon(d: DockItem, filled: Record<string, boolean>) {
  const dir = folderOf(d);
  if (dir) return filled[dir] === false ? FOLDER.empty : FOLDER.full;
  return d.kind === 'app' ? FOLDER.app : d.kind === 'note' ? FOLDER.note : d.kind === 'create' ? FOLDER.new : d.kind === 'block' ? FOLDER.page : FOLDER.empty;
}
export const SERIF = 'SHOSerif';
const INK = '#1a1a1a';
const GREY = '#555555';
const COLS = 6;
const PER_ROW = 5;

type NewNote = (d: Extract<DockItem, {kind: 'create'}>) => void;

/** The layout's measures for each tablet, from the mockup. */
function measures(nomad: boolean) {
  return nomad
    ? {m: 28, clock: 17, date: 15, head: 25, headTop: 18, icon: 22, row: 26, name: 17, rowGap: 14, colGap: 14, ruleGap: 18, recentGap: 18, tileGap: 16, tileRowGap: 22, title: 15}
    : {m: 40, clock: 18, date: 17, head: 31, headTop: 26, icon: 26, row: 30, name: 18, rowGap: 16, colGap: 18, ruleGap: 22, recentGap: 22, tileGap: 24, tileRowGap: 28, title: 18};
}

/** Whether a folder holds anything (hidden files aside); false when it can't be read. */
function useFilled(items: DockItem[], nonce: number): Record<string, boolean> {
  const [filled, setFilled] = useState<Record<string, boolean>>({});
  const tick = useRefreshTick();
  const key = items.map(d => folderOf(d) ?? '').join('|');
  useEffect(() => {
    let alive = true;
    const paths = [...new Set(items.map(folderOf).filter((p): p is string => !!p))];
    Promise.all(paths.map(async p => [p, (await listDirCached(p, 60_000)).some(e => !e.name.startsWith('.'))] as const)).then(r => {
      if (alive) setFilled(Object.fromEntries(r));
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce, tick]);
  return filled;
}

/** The time in bold and the date under it, at the top centre. */
function Clock({hour24, nonce, z, font}: {hour24: boolean; nonce: number; z: ReturnType<typeof measures>; font?: string}) {
  const {now} = useNow(nonce);
  const {time, ampm} = timeParts(now, hour24);
  const ff = font ? {fontFamily: font} : null;
  return (
    <View pointerEvents="none" style={{position: 'absolute', left: 0, right: 0, top: 14, alignItems: 'center'}}>
      <Text style={[{fontSize: z.clock, fontWeight: '700', color: INK, lineHeight: z.clock * 1.25}, ff]}>
        {time}
        {ampm ? ` ${ampm}` : ''}
      </Text>
      <Text style={[{fontSize: z.date, color: GREY, marginTop: 2}, ff]}>{`${DAYS[now.getDay()]} ${now.getDate()} ${MONTHS[now.getMonth()]}`}</Text>
    </View>
  );
}

const Heading = ({text, z, top}: {text: string; z: ReturnType<typeof measures>; top: number}) => (
  <Text style={{fontFamily: SERIF, fontSize: z.head, color: INK, marginTop: top, marginBottom: 0, letterSpacing: 0.3, lineHeight: z.head * 1.3}}>{text}</Text>
);

/** The folder buttons: rows of six, running to the last one set up. */
const Folders = memo(function Folders({items, nonce, z, width, font, onBlock, onNewNote}: {items: DockItem[]; nonce: number; z: ReturnType<typeof measures>; width: number; font?: string; onBlock: (b: string) => void; onNewNote?: NewNote}) {
  const filled = useFilled(items, nonce);
  let last = -1;
  items.forEach((d, i) => d.kind !== 'none' && (last = i));
  const shown = items.slice(0, Math.max(1, Math.ceil((last + 1) / COLS)) * COLS);
  const w = (width - 2 * z.m - (COLS - 1) * z.colGap) / COLS;
  const ff = font ? {fontFamily: font} : null;
  if (last < 0) return <Text style={[{fontSize: z.name, color: GREY, height: z.row, textAlignVertical: 'center'}, ff]}>No folders yet: add them in SuperHubOne settings (the cog).</Text>;
  return (
    <View style={{flexDirection: 'row', flexWrap: 'wrap', columnGap: z.colGap, rowGap: z.rowGap}}>
      {shown.map((d, i) =>
        d.kind === 'none' ? (
          <View key={i} style={{width: w, height: z.row}} />
        ) : (
          <TouchableOpacity key={i} onPress={() => pressDock(d, onBlock, onNewNote)} style={{width: w, height: z.row, flexDirection: 'row', alignItems: 'center'}}>
            <Image source={folderIcon(d, filled)} style={{width: z.icon, height: z.icon}} fadeDuration={0} />
            <Text style={[{fontSize: z.name, color: INK, marginLeft: 9, flex: 1}, ff]} numberOfLines={1}>
              {d.label || 'Folder'}
            </Text>
          </TouchableOpacity>
        ),
      )}
    </View>
  );
});

/** The last opened pages, five to a row. */
const Recent = memo(function Recent({count, nonce, preferNoteCover, z, width, font}: {count: number; nonce: number; preferNoteCover: boolean; z: ReturnType<typeof measures>; width: number; font?: string}) {
  const items = useRecentThumbs(count, nonce, preferNoteCover);
  const w = (width - 2 * z.m - (PER_ROW - 1) * z.tileGap) / PER_ROW;
  const ff = font ? {fontFamily: font} : null;
  if (items === null) return <Text style={[{fontSize: z.title, color: GREY}, ff]}>loading…</Text>;
  if (!items.length) return <Text style={[{fontSize: z.title, color: GREY}, ff]}>Nothing opened yet.</Text>;
  return (
    <View style={{flexDirection: 'row', flexWrap: 'wrap', columnGap: z.tileGap, rowGap: z.tileRowGap}}>
      {items.map(t => (
        <TouchableOpacity key={t.path} style={{width: w}} onPress={() => openFile(t.path, 0)}>
          <View style={{width: w, height: w / 0.75, borderWidth: 1.5, borderColor: '#bdbdbd', borderRadius: 3, overflow: 'hidden', backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center'}}>
            <ThumbFace t={t} size={z.title + 6} />
          </View>
          <Text style={[{fontSize: z.title, color: INK, marginTop: 8}, ff]} numberOfLines={1}>
            {noteTitle(t.path)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
});

export function SuperMinimalHome({items, recent, nomad, hour24, preferNoteCover, nonce, font, onBlock, onNewNote}: {items: DockItem[]; recent: number; nomad: boolean; hour24: boolean; preferNoteCover: boolean; nonce: number; font?: string; onBlock: (b: string) => void; onNewNote?: NewNote}) {
  const {width} = useWindowDimensions();
  const z = measures(nomad);
  return (
    <View style={{flex: 1, backgroundColor: '#ffffff'}}>
      <ScrollView style={{flex: 1}} contentContainerStyle={{paddingHorizontal: z.m, paddingBottom: 30}}>
        {/* the cog on the left, refresh and fold on the right, the clock between them */}
        <View style={{height: nomad ? 64 : 80, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: -4}}>
          <HeaderIcon glyph="gear" onPress={CONTROLS.gear} size={nomad ? 0.85 : 0.92} />
          <View style={{flexDirection: 'row'}}>
            <HeaderIcon glyph="refresh" onPress={CONTROLS.refresh} size={nomad ? 0.85 : 0.92} />
            <HeaderIcon glyph="fold" gap onPress={CONTROLS.fold} size={nomad ? 0.85 : 0.92} />
          </View>
          <Clock hour24={hour24} nonce={nonce} z={z} font={font} />
        </View>
        <Heading text="Folders" z={z} top={z.headTop - 4} />
        <View style={{marginTop: nomad ? 8 : 12}}>
          <Folders items={items} nonce={nonce} z={z} width={width} font={font} onBlock={onBlock} onNewNote={onNewNote} />
        </View>
        {recent > 0 && (
          <>
            <View style={{height: 1, backgroundColor: '#c8c8c8', marginTop: z.ruleGap}} />
            <Heading text="Last opened" z={z} top={z.headTop - 4} />
            <View style={{marginTop: nomad ? 14 : 20}}>
              <Recent count={recent} nonce={nonce} preferNoteCover={preferNoteCover} z={z} width={width} font={font} />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
