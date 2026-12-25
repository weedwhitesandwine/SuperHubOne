"""SuperMinimal's two gallery previews (assets/previews/superminimal-{manta,nomad}.png, 720 x 960): a made-up home
screen drawn as HTML in the look's own measures, shot in headless Chromium. Run from the plugin folder:
python3 asset-src/superminimal/preview.py
Also writes the README picture (docs/img/6-superminimal.png) and the hero's screen (asset-src/hero/superminimal-mockup.png)."""
import base64, os, subprocess, tempfile
FOLDER = 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'
NAMES = ['Note', 'Document', 'Export', 'Inbox', 'MyStyle', 'Screenshot', 'Daily', 'Work', 'Journal', 'Calendar:A', 'Starred:S', 'New note:+']
EMPTY = {'Screenshot', 'Export'}
PAGES = ['Meeting notes', 'Journal', 'Reading list', 'Book club', 'Recipes', 'Sketches', 'Garden plan', 'Packing list', 'Lecture 4', 'Ideas']
font = base64.b64encode(open('asset-src/fonts-sub/SHOSerif.ttf', 'rb').read()).decode()

def page(nomad):
    w, h = (702, 936) if nomad else (960, 1280)
    m, icon, name, head, tg, rg = (28, 22, 17, 25, 16, 22) if nomad else (40, 26, 18, 31, 24, 28)
    def fold(n):
        n, _, mark = n.partition(':')
        inside = ('<path d="M12 11.6v3.8M10.1 13.5h3.8" fill="none" stroke="#1a1a1a" stroke-width="0.95" stroke-linecap="round"/>' if mark == '+'
                  else f'<text x="12" y="16.5" text-anchor="middle" font-family="S" font-size="8.4" fill="#1a1a1a">{mark}</text>' if mark else '')
        fill = '#fff' if mark or n in EMPTY else '#1a1a1a'
        return f'<div class="f"><svg width="{icon}" height="{icon}" viewBox="0 0 24 24"><path d="{FOLDER}" fill="{fill}" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>{inside}</svg><span>{n}</span></div>'
    folders = ''.join(fold(n) for n in NAMES)
    lines = [[88, 70, 82, 58, 90, 64, 76], [64, 86, 74, 90, 52, 80, 70], [90, 60, 84, 72, 66, 88, 58]]
    pages = ''.join(f'<div><div class="t">{"".join(f"<i style=width:{x}%></i>" for x in lines[i % 3])}</div><div class="n">{p}</div></div>' for i, p in enumerate(PAGES))
    png = lambda g: base64.b64encode(open(f'assets/looks/minimal/{g}.png', 'rb').read()).decode()
    btn = lambda g: f'<b><img src="data:image/png;base64,{png(g)}"></b>'
    return f'''<!doctype html><html><head><style>
@font-face{{font-family:S;src:url(data:font/ttf;base64,{font})}}
body{{margin:0;width:{w}px;height:{h}px;overflow:hidden;background:#fff;font-family:Roboto,Arial,sans-serif;color:#1a1a1a}}
.top{{height:{64 if nomad else 80}px;display:flex;justify-content:space-between;align-items:center;padding:0 {m-4}px;position:relative}}
.top b{{display:inline-block;width:{44 if nomad else 48}px;height:{44 if nomad else 48}px;border-radius:50%;background:#ececec;margin-left:12px;vertical-align:middle;position:relative}} .top b img{{position:absolute;left:25%;top:25%;width:50%;height:50%}}
.clock{{position:absolute;left:0;right:0;top:14px;text-align:center}}
.clock div:first-child{{font-weight:700;font-size:{17 if nomad else 18}px}} .clock div+div{{color:#555;font-size:{15 if nomad else 17}px;margin-top:2px}}
h2{{font-family:S;font-weight:400;font-size:{head}px;margin:{14 if nomad else 22}px {m}px 0}}
.grid{{display:grid;grid-template-columns:repeat(6,1fr);column-gap:{14 if nomad else 18}px;row-gap:{14 if nomad else 16}px;margin:{8 if nomad else 12}px {m}px 0}}
.f{{display:flex;align-items:center;gap:9px;height:{26 if nomad else 30}px;font-size:{name}px;white-space:nowrap;overflow:hidden}}
.f svg{{flex:none}} .f span{{overflow:hidden;text-overflow:ellipsis}}
hr{{border:0;height:1px;background:#c8c8c8;margin:{18 if nomad else 22}px {m}px 0}}
.rec{{display:grid;grid-template-columns:repeat(5,1fr);column-gap:{tg}px;row-gap:{rg}px;margin:{14 if nomad else 20}px {m}px 0}}
.t{{aspect-ratio:3/4;border:1.5px solid #bdbdbd;border-radius:3px;padding:18px 14px 0;box-sizing:border-box}}
.t i{{display:block;height:3px;background:#c4c4c4;border-radius:2px;margin-bottom:13px}}
.n{{font-size:{15 if nomad else 18}px;margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
</style></head><body>
<div class="top"><span>{btn('gear')}</span><span>{btn('refresh')}{btn('fold')}</span><div class="clock"><div>9:41</div><div>Thursday 14 January</div></div></div>
<h2>Folders</h2><div class="grid">{folders}</div><hr><h2>Last opened</h2><div class="rec">{pages}</div>
</body></html>''', w, h

tmp = tempfile.mkdtemp()
for nomad in (False, True):
    html, w, h = page(nomad)
    src = os.path.join(tmp, 'p.html'); open(src, 'w').write(html)
    shot = os.path.join(tmp, 'p.png')
    subprocess.run(['chromium', '--headless', '--disable-gpu', '--hide-scrollbars', f'--window-size={w},{h}', f'--screenshot={shot}', 'file://' + src], check=True, capture_output=True)
    out = f'assets/previews/superminimal-{"nomad" if nomad else "manta"}.png'
    subprocess.run(['magick', shot, '-resize', '720x960!', '-colorspace', 'Gray', '-colors', '256', out], check=True)
    print('wrote', out)
    if not nomad:
        subprocess.run(['magick', shot, '-colorspace', 'Gray', '-colors', '256', 'docs/img/6-superminimal.png'], check=True)
        print('wrote docs/img/6-superminimal.png')
        # the hero's tablet screen, at the Manta's own 1920 x 2560
        big = os.path.join(tmp, 'big.png')
        subprocess.run(['chromium', '--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2', f'--window-size={w},{h}', f'--screenshot={big}', 'file://' + src], check=True, capture_output=True)
        subprocess.run(['magick', big, '-colorspace', 'Gray', '-colors', '256', 'asset-src/hero/superminimal-mockup.png'], check=True)
        print('wrote asset-src/hero/superminimal-mockup.png')
