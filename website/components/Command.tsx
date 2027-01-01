'use client';

import { useState } from 'react';

/** Commands for the terminal, with a button to copy them. */
export function Command({ children }: { children: string }) {
  const [label, setLabel] = useState('Copy');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setLabel('Copied');
    } catch {
      setLabel('Select the text to copy it');
    }
    setTimeout(() => setLabel('Copy'), 2500);
  };

  return (
    <div className="command">
      <pre tabIndex={0}>{children}</pre>
      <button onClick={copy} aria-live="polite">
        {label}
      </button>
    </div>
  );
}
