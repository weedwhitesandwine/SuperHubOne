/**
 * SuperHubOne's nine looks: their names, what they are like, their preview pictures for the settings
 * gallery, and which tablet layout to use.
 */
import {Dimensions} from 'react-native';
import type {LookId, ScreenChoice} from '../config';

/** Gamer's nine console buttons, in the order of the home buttons list. */
export const SLOT_NAMES = ['D-pad up', 'D-pad left', 'D-pad right', 'D-pad down', 'Left pill', 'Right pill', 'B button', 'A button', 'Speaker'];

/** Everything that differs between the looks, in one place: the home screen and settings read it from here. */
interface LookInfo {
  id: LookId;
  name: string;
  family: 'Classic' | 'Futuristic' | 'Retro';
  blurb: string;
  /** Which home screen draws it: the classic clock + buttons + recent pages, the console, or a drawn look. */
  renderer: 'classic' | 'console' | 'drawn' | 'folders';
  /** How many home buttons it has, and their names when they are not simply numbered. */
  slots: number;
  slotNames?: string[];
  /** This month's calendar beside the clock, per tablet. */
  calendar: {manta: boolean; nomad: boolean};
  /** Recent pages: a chosen number, shown or hidden, or none. */
  recent: 'count' | 'toggle' | 'none';
  /** Offers bold or thin clock digits. */
  clockWeight: boolean;
}

const DRAWN_LOOK = {renderer: 'drawn', slots: 10, calendar: {manta: true, nomad: false}, recent: 'toggle', clockWeight: false} as const;
export const LOOKS: LookInfo[] = [
  {id: 'pencil', name: 'Pencil sketch', family: 'Classic', blurb: 'Hand-drawn pencil icons and a sketched frame around the clock.', renderer: 'classic', slots: 10, calendar: {manta: false, nomad: false}, recent: 'count', clockWeight: true},
  {id: 'minimal', name: 'Minimal', family: 'Classic', blurb: 'Clean line icons on soft tiles, with this month’s calendar beside the clock.', renderer: 'classic', slots: 10, calendar: {manta: true, nomad: true}, recent: 'count', clockWeight: true},
  {id: 'superminimal', name: 'SuperMinimal', family: 'Classic', blurb: 'Minimal, pared right back: rows of small folders, a thin rule, then your last opened pages.', renderer: 'folders', slots: 24, calendar: {manta: false, nomad: false}, recent: 'count', clockWeight: false},
  {id: 'reading', name: 'Reading room', family: 'Classic', blurb: 'A library reading room: Garamond type, a double-ruled clock card and your recent pages as books.', renderer: 'classic', slots: 10, calendar: {manta: true, nomad: true}, recent: 'count', clockWeight: true},
  {id: 'gamer', name: 'Gamer', family: 'Classic', blurb: 'A retro handheld console. Its nine buttons are yours to point at anything.', renderer: 'console', slots: 9, slotNames: SLOT_NAMES, calendar: {manta: false, nomad: false}, recent: 'none', clockWeight: false},
  {id: 'orbit', name: 'Orbit', family: 'Futuristic', blurb: 'Hairline rings like an instrument dial. The battery is the arc around the clock.', ...DRAWN_LOOK},
  {id: 'interface', name: 'Interface', family: 'Futuristic', blurb: 'Cut-corner panels on a faint dot grid, like a cockpit display.', ...DRAWN_LOOK},
  {id: 'lattice', name: 'Lattice', family: 'Futuristic', blurb: 'An outlined honeycomb: black lines on white, no filled blocks.', ...DRAWN_LOOK},
  {id: 'ready', name: 'Ready', family: 'Retro', blurb: 'An 8-bit home computer at the READY prompt, with pixel icons.', ...DRAWN_LOOK},
];

export const lookInfo = (id: LookId) => LOOKS.find(l => l.id === id) ?? LOOKS[1];

export {PREVIEWS} from './parts';

/** The tablet this is, from the screen size: the Nomad is about 702 device units wide, the Manta 960. */
export function detectedNomad(): boolean {
  const {width, height} = Dimensions.get('screen');
  return Math.min(width, height) < 850;
}

/** Whether to lay the home screen out for the Nomad: the setting, or the screen size when it is Automatic. */
export function nomadLayout(choice?: ScreenChoice): boolean {
  if (choice === 'nomad') return true;
  if (choice === 'manta') return false;
  return detectedNomad();
}
