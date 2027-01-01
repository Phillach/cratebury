import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Howdy } from '@/components/Howdy';
import { DESCRIPTION, SITE, TITLE } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#a5dc6e' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Howdy />
      </body>
    </html>
  );
}
