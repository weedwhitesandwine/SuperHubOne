"""SuperMinimal's button icons (assets/looks/superminimal/folder-*.png, 96 px): Minimal's folder (Lucide 'folder',
ISC) black when full, white when empty, and white folders with a small mark for what a button opens: A an app,
N a note or document, S a SuperHubOne page, + something new. The letters are in SHO Serif (the headings'
Playfair Display), drawn in headless Chromium. Run from the plugin folder: python3 asset-src/superminimal/icons.py"""
import base64, os, subprocess, tempfile
FOLDER = 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'
INK = '#1a1a1a'
ICONS = [('full', None, INK), ('empty', None, '#fff'), ('app', 'A', '#fff'), ('note', 'N', '#fff'), ('page', 'S', '#fff'), ('new', '+', '#fff')]

def svg(mark, fill):
    inside = ''
    if mark == '+':
        inside = f'<path d="M12 11.6v3.8M10.1 13.5h3.8" fill="none" stroke="{INK}" stroke-width="0.95" stroke-linecap="round"/>'
    elif mark:
        inside = f'<text x="12" y="16.5" text-anchor="middle" font-family="S" font-size="8.4" fill="{INK}">{mark}</text>'
    return f'<svg width="96" height="96" viewBox="0 0 24 24"><path d="{FOLDER}" fill="{fill}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>{inside}</svg>'

tmp = tempfile.mkdtemp()
font = base64.b64encode(open('asset-src/fonts-sub/SHOSerif.ttf', 'rb').read()).decode()
html = ('<!doctype html><html><head>'
        '<style>@font-face{font-family:S;src:url(data:font/ttf;base64,' + font + ')}body{margin:0;background:#fff;display:flex}svg{display:block}</style></head><body>' + ''.join(svg(m, f) for _, m, f in ICONS) + '</body></html>')
open(os.path.join(tmp, 'i.html'), 'w').write(html)
shot = os.path.join(tmp, 'i.png')
subprocess.run(['chromium', '--headless', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=5000', f'--window-size={96 * len(ICONS)},96', f'--screenshot={shot}', 'file://' + tmp + '/i.html'], check=True, capture_output=True)
for k, (name, _, _) in enumerate(ICONS):
    out = f'assets/looks/superminimal/folder-{name}.png'
    subprocess.run(['magick', shot, '-crop', f'96x96+{96 * k}+0', '+repage', '-colorspace', 'Gray', '-depth', '8', out], check=True)
    print('wrote', out)
