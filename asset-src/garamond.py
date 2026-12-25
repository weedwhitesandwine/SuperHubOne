"""Trim EB Garamond (asset-src/fonts, SIL OFL) into the Reading room look's fonts in asset-src/fonts-sub, then
write them into src/fonts/garamond.ts as base64. Run from the plugin folder: uv run --with fonttools python -I asset-src/garamond.py

EBGaramond-Regular / -SemiBold / -Italic are the variable fonts fixed at one weight and cut down to Latin text.
EBGaramond-SC is the 500 weight with its small capitals put in place of the lower-case letters, so small-cap
headings draw the same everywhere without relying on the font feature reaching Android's text drawing."""
import base64
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

SRC, OUT = 'asset-src/fonts', 'asset-src/fonts-sub'
TEXT = '0020-007E,00A0-00FF,0131,0152-0153,2013-2014,2018-201E,2022,2026,2032-2033,2039-203A,20AC,2122'
FEATURES = ['kern', 'liga', 'smcp', 'c2sc', 'onum', 'lnum', 'pnum', 'tnum']


def cut(src: str, wght: int, name: str, unicodes: str, small_caps=False):
    f = instantiateVariableFont(TTFont(f'{SRC}/{src}'), {'wght': wght}, updateFontNames=True)
    if small_caps:
        # point each lower-case letter at its small capital (the font's smcp substitution)
        cmap = dict(f.getBestCmap())
        smcp = {}
        for rec in f['GSUB'].table.FeatureList.FeatureRecord:
            if rec.FeatureTag == 'smcp':
                for li in rec.Feature.LookupListIndex:
                    for st in f['GSUB'].table.LookupList.Lookup[li].SubTable:
                        st = getattr(st, 'ExtSubTable', st)
                        if hasattr(st, 'mapping'):
                            smcp.update(st.mapping)
        for t in f['cmap'].tables:
            for cp in range(ord('a'), ord('z') + 1):
                g = cmap.get(cp)
                if g in smcp and cp in t.cmap:
                    t.cmap[cp] = smcp[g]
    opt = subset.Options()
    opt.layout_features = [] if small_caps else FEATURES
    opt.layout_features += ['kern']
    opt.hinting = False
    opt.name_IDs = ['*']
    opt.notdef_outline = True
    s = subset.Subsetter(opt)
    s.populate(unicodes=subset.parse_unicodes(unicodes))
    s.subset(f)
    f.save(f'{OUT}/{name}.ttf')
    return name


names = [
    cut('EBGaramond[wght].ttf', 400, 'EBGaramond-Regular', TEXT),
    cut('EBGaramond[wght].ttf', 600, 'EBGaramond-SemiBold', TEXT),
    cut('EBGaramond-Italic[wght].ttf', 400, 'EBGaramond-Italic', TEXT),
    cut('EBGaramond[wght].ttf', 500, 'EBGaramond-SC', '0020-007E,00B7,2013-2014,2019', small_caps=True),
]
L = ['/**',
     " * The Reading room look's fonts: EB Garamond (SIL Open Font License 1.1, licence in assets/fonts/), trimmed",
     ' * by asset-src/garamond.py and embedded as base64 so the plugin stays offline. EBGaramond-SC has small capitals',
     ' * in place of its lower-case letters. Registered by registerLookFonts before the look first draws.',
     ' */',
     'export const GARAMOND_FONTS: Record<string, string> = {']
for n in names:
    L.append(f"  '{n}': '{base64.b64encode(open(f'{OUT}/{n}.ttf', 'rb').read()).decode()}',")
L.append('};')
open('src/fonts/garamond.ts', 'w').write('\n'.join(L) + '\n')
print('wrote', ', '.join(names))
