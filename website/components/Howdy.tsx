'use client';

import { useEffect } from 'react';
import { REPO } from '@/lib/site';

const MESSAGE = String.raw`
  _   _                  _       _
 | | | | _____      ____| |_   _| |
 | |_| |/ _ \ \ /\ / / _${'`'} | | | | |
 |  _  | (_) \ V  V / (_| | |_| |_|
 |_| |_|\___/ \_/\_/ \__,_|\__, (_)
                           |___/
      _/\/\/\_
   .============.
   |  .------.  |
   |  | ^  ^ |  |    You looked inside the crate.
   |  |  __  |  |    The rest of the code is here:
   |  '------'  |    ${REPO}
   '-||------||-'
`;

let told = false;

/** Greets the people who look inside: in the console, and at the top of the page in the inspector. */
export function Howdy() {
  useEffect(() => {
    if (told) return;
    told = true;
    console.log(`%c${MESSAGE}`, 'font-family: monospace; line-height: 1.2');
    document.insertBefore(new Comment(MESSAGE), document.documentElement);
  }, []);
  return null;
}
