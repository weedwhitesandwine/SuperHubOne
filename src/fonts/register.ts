/**
 * The drawn looks' fonts (and Reading room's EB Garamond, SuperMinimal's SHO Serif), registered only for the look in use and before its home screen first draws
 * (React Native resolves a font family once). After the first start the native side already holds a
 * saved copy, so only the family name crosses over; the base64 module is loaded only when it doesn't.
 */
import {NativeModules} from 'react-native';
import SPEC from '../looks/spec.json';

const {DashboardNative} = NativeModules;
const done = new Set<string>();

/** Reading room's families (src/fonts/garamond.ts). */
export const READING_FONTS = ['EBGaramond-Regular', 'EBGaramond-SemiBold', 'EBGaramond-Italic', 'EBGaramond-SC'];

/** Every font a drawn look uses, read from its spec (any key named font or ending in Font). */
function fontsOf(look: string): string[] {
  const out = new Set<string>();
  const walk = (v: any) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object')
      for (const [k, x] of Object.entries(v)) {
        if (typeof x === 'string' && (k === 'font' || k.endsWith('Font'))) out.add(x);
        else walk(x);
      }
  };
  walk((SPEC as any)[look]);
  if (look === 'reading') READING_FONTS.forEach(f => out.add(f));
  if (look === 'superminimal') out.add('SHOSerif');
  return [...out];
}

export async function registerLookFonts(look: string): Promise<void> {
  const todo = fontsOf(look).filter(f => !done.has(f));
  if (!todo.length) return;
  await Promise.all(
    todo.map(async family => {
      try {
        let ok = await DashboardNative?.registerCachedFont?.(family);
        if (!ok) {
          const b64 =
            family === 'PetMe64' ? require('./petme').PETME64_B64 : family === 'SHOSerif' ? require('./playfair').SHO_SERIF_B64 : family.startsWith('EBGaramond') ? require('./garamond').GARAMOND_FONTS[family] : require('./looks').LOOK_FONTS[family];
          if (b64) ok = await DashboardNative?.registerFontBase64?.(b64, family);
        }
        if (ok) done.add(family);
      } catch {}
    }),
  );
}
