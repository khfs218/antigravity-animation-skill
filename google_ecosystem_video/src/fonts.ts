import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';
import { loadFont as loadRubik } from '@remotion/google-fonts/Rubik';

export const cairo = loadCairo('normal', {
  weights: ['600', '700', '800', '900'],
  subsets: ['arabic', 'latin'],
});

export const rubik = loadRubik('normal', {
  weights: ['500', '600', '700', '800', '900'],
  subsets: ['latin'],
});

export const FONT_ARABIC = cairo.fontFamily;
export const FONT_LATIN = rubik.fontFamily;
