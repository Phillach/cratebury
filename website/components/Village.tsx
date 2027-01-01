'use client';

import { useEffect, useRef, useState } from 'react';
import { file } from '@/lib/site';

/** What `village.js` gives to the page around it. */
type VillageWindow = Window & { village: { showHour(hour: number): void } };

/** The real village, with pretend agents. Its button turns the whole page to night and back. */
export function Village() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [night, setNight] = useState(false);
  const [source, setSource] = useState<string>();

  // The frame starts after the listener, so that its message is never missed.
  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow && event.data === 'village-ready') setReady(true);
    };
    addEventListener('message', listen);
    setSource(file('village/index.html?demo&project=recipe-box&hour=13'));
    return () => removeEventListener('message', listen);
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute('data-night', night);
    const inside = frame.current?.contentWindow as VillageWindow | null | undefined;
    if (!ready || !inside) return;
    inside.document.documentElement.toggleAttribute('data-night', night);
    inside.village.showHour(night ? 22 : 13);
  }, [night, ready]);

  return (
    <div className="village">
      <img src={file('village.png')} alt="" />
      {source && <iframe ref={frame} src={source} title="The village, with pretend agents at work" data-ready={ready} />}
      <button className="button quiet" onClick={() => setNight(!night)}>
        {night ? 'Back to daytime' : 'See it at night'}
      </button>
    </div>
  );
}
