/** Text size steps (multiplier of the default size). 1 = 100%. */
export const FONT_SCALES = [0.875, 1, 1.125, 1.25, 1.375, 1.5] as const;
export const DEFAULT_FONT_SCALE_INDEX = 1;
export const FONT_SCALE_STORAGE_KEY = "font-scale";
/** Browser default root size; Tailwind sizes are rem-based, so scaling this scales the UI text. */
export const BASE_ROOT_PX = 16;

/**
 * Inline script for <head>: applies the saved size before first paint so the
 * page doesn't render at the default size and then jump.
 */
export const FONT_SCALE_INIT_SCRIPT = `try{var s=Number(localStorage.getItem(${JSON.stringify(
  FONT_SCALE_STORAGE_KEY
)}));if([${FONT_SCALES.join(",")}].indexOf(s)>-1&&s!==1)document.documentElement.style.fontSize=(${BASE_ROOT_PX}*s)+"px";}catch(e){}`;
