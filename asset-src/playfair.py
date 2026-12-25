"""Trim Playfair Display (asset-src/fonts, SIL OFL 1.1) into SuperMinimal's heading font and write it into
src/fonts/playfair.ts as base64. Run from the plugin folder: uv run --with fonttools python -I asset-src/playfair.py

The variable font is fixed at weight 400 and cut down to Latin text. "Playfair Display" is a Reserved Font Name
under its licence, so this modified copy is renamed "SHO Serif" (family SHOSerif) before it is embedded."""
import base64
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

SRC, OUT = 'asset-src/fonts', 'asset-src/fonts-sub'
TEXT = '0020-007E,00A0-00FF,0131,0152-0153,2013-2014,2018-201E,2022,2026,20AC'

f = instantiateVariableFont(TTFont(f'{SRC}/PlayfairDisplay[wght].ttf'), {'wght': 400}, updateFontNames=True)
opt = subset.Options()
opt.layout_features = ['kern', 'liga', 'lnum']
opt.hinting = False
opt.name_IDs = ['*']
opt.notdef_outline = True
s = subset.Subsetter(opt)
s.populate(unicodes=subset.parse_unicodes(TEXT))
s.subset(f)
# a Reserved Font Name may not be kept on a modified copy: rename every name record that carries it
names = f['name']
for rec in names.names:
    t = rec.toUnicode()
    if 'Playfair' in t and rec.nameID in (1, 3, 4, 6, 16, 17, 21, 22):
        rec.string = t.replace('Playfair Display', 'SHO Serif').replace('PlayfairDisplay', 'SHOSerif').replace('Playfair', 'SHO Serif')
if 'DSIG' in f:
    del f['DSIG']
f.save(f'{OUT}/SHOSerif.ttf')
open('src/fonts/playfair.ts', 'w').write(
    '/**\n'
    " * SuperMinimal's heading font: Playfair Display (SIL Open Font License 1.1, licence in assets/fonts/), fixed at\n"
    ' * weight 400, trimmed and renamed SHO Serif by asset-src/playfair.py (its name is reserved), embedded as base64\n'
    ' * so the plugin stays offline. Registered by registerLookFonts before the look first draws.\n'
    ' */\n'
    f"export const SHO_SERIF_B64 = '{base64.b64encode(open(f'{OUT}/SHOSerif.ttf', 'rb').read()).decode()}';\n")
print('wrote SHOSerif', len(open(f'{OUT}/SHOSerif.ttf', 'rb').read()), 'bytes')
