import type { Metadata } from 'next';
import { Sprite } from '@/components/Sprite';
import { file } from '@/lib/site';

export const metadata: Metadata = { title: 'Page not found - Cratebury' };

export default function NotFound() {
  return (
    <main className="lost">
      <div className="box">
        <Sprite art="mayor-ask" />
        <h1>This road goes nowhere</h1>
        <p>There is no page at this address. The village is just around the corner.</p>
        <a className="button" href={file('')}>
          Back to the village
        </a>
      </div>
    </main>
  );
}
