import sizes from '@/lib/art.json';
import { file } from '@/lib/site';

export type Art = Exclude<keyof typeof sizes, `${string}-night`>;

/** A picture of the village. Each of its pixels is `--px` wide. Outdoor ones change at night. */
export function Sprite({ art }: { art: Art }) {
  const [width, height] = sizes[art];
  const picture = (name: string, time = '') => (
    <img
      src={file(`art/${name}.png`)}
      alt=""
      width={width * 3}
      height={height * 3}
      className={`sprite ${time}`}
      style={{ width: `calc(${width} * var(--px))`, height: `calc(${height} * var(--px))` }}
    />
  );
  const night = `${art}-night`;
  if (!(night in sizes)) return picture(art);
  return (
    <>
      {picture(art, 'by-day')}
      {picture(night, 'by-night')}
    </>
  );
}
