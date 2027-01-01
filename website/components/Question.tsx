'use client';

import { type FormEvent, useState } from 'react';
import { Sprite } from './Sprite';

const CHOICES = [
  { label: 'Wind arrows', note: 'Small arrows show the direction at each buoy.' },
  { label: 'Numbers only', note: 'Shorter, and easy to print.' },
];

/** A question like the ones in the app. The visitor can answer it. */
export function Question() {
  const [pick, setPick] = useState(0);
  const [sent, setSent] = useState(false);

  const answer = (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <form className="question box" onSubmit={answer}>
      <div className="question-head">
        <Sprite art={sent ? 'mayor-done' : 'mayor-ask'} />
        <div>
          <h3>wind-report</h3>
          <p className="status" data-sent={sent} role="status">
            {sent ? `Got it: ${CHOICES[pick].label.toLowerCase()}` : 'Needs you'}
          </p>
        </div>
      </div>
      <fieldset disabled={sent}>
        <legend>How should the report show the wind?</legend>
        {CHOICES.map(({ label, note }, i) => (
          <label key={label} className="choice">
            <input type="radio" name="wind" checked={pick === i} onChange={() => setPick(i)} />
            <span>
              {label}
              <small>{note}</small>
            </span>
          </label>
        ))}
      </fieldset>
      {sent ? (
        <button key="again" type="button" className="button quiet" onClick={() => setSent(false)}>
          Ask me again
        </button>
      ) : (
        <button key="send" type="submit" className="button">
          Send answer
        </button>
      )}
    </form>
  );
}
