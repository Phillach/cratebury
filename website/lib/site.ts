export const SITE = 'https://cratebury.com';
export const REPO = 'https://github.com/Phillach/cratebury';
export const REX = 'https://www.superlogical.com/rex';
export const BLOOD = 'https://blood-lang.org/';
export const AUTHOR_PAGE = 'https://github.com/Phillach';
export const TITLE = 'Cratebury - A pixel village for your coding agents';
export const DESCRIPTION =
  'A Mac app that shows your Claude Code, Pi and omp sessions as little wooden crates at work in a pixel art village.';

/** The address of a file in `public`. */
export const file = (path: string) => `${process.env.NEXT_PUBLIC_BASE ?? ''}/${path}`;
