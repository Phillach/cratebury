import type { Metadata } from 'next';
import { Command } from '@/components/Command';
import { Question } from '@/components/Question';
import { type Art, Sprite } from '@/components/Sprite';
import { Village } from '@/components/Village';
import { AUTHOR_PAGE, BLOOD, file, REPO, REX } from '@/lib/site';

/** The houses along the road, with the signs that they have in the village. */
const HOUSES: { sign: string; art: Art; text: string }[] = [
  { sign: 'Explore', art: 'library', text: 'The library. Agents come here to read files, search the codebase or look something up on the web.' },
  { sign: 'Make', art: 'workshop', text: 'The workshop. Files get edited here.' },
  { sign: 'Run', art: 'mill', text: 'The mill, for commands. Its wheel turns while someone is at work inside.' },
  { sign: 'Check', art: 'greenhouse', text: 'The greenhouse, for tests, lint, type checks and builds.' },
  { sign: 'Deliver', art: 'post', text: 'The post office. Commits, pushes and pull requests leave from here.' },
  { sign: 'Rest', art: 'inn', text: 'The inn. An agent with nothing to do goes to sleep.' },
];

export const metadata: Metadata = { alternates: { canonical: '/' } };

const INSTALL = `curl -fsSL https://blood-lang.org/install.sh |
  BLOOD_VERSION=0.0.30 sh
brew install lld
git clone ${REPO}.git
cd cratebury
scripts/build-app.sh --install`;

const TREES = ['pine-0', 'tree-1', 'pine-2', 'tree-0', 'tree-2', 'pine-1'] as const;

/** Two rows of trees across the page. */
function Woods() {
  return (
    <div className="woods" aria-hidden="true">
      {[0, 3].map((shift) => (
        <div key={shift}>
          {Array.from({ length: 40 }, (_, i) => (
            <Sprite key={i} art={TREES[(i * 5 + (i >> 2) + shift) % TREES.length]} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <>
      <header className="top">
        <a className="brand box" href="#top">
          <img src={file('village/brand/crate.svg')} alt="" width={48} height={45} />
          Cratebury
        </a>
        <nav className="box" aria-label="Page">
          <a href="#houses">Houses</a>
          <a href="#answer">
            Answer<span className="wide"> your agents</span>
          </a>
          <a href="#install">Install</a>
          <a href={REPO} target="_blank">GitHub</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <Village />
          <Woods />
          <div className="welcome box">
            <h1>Your coding agents&apos; little village</h1>
            <p>
              Cratebury is a Mac app that shows your Claude Code, Pi and omp sessions as wooden crates in a village. Each
              one walks to the house for the work it is doing.
            </p>
            <p>The village here is the real app with pretend agents. Click a crate to see what it is up to.</p>
            <div className="actions">
              <a className="button" href="#install">
                Install Cratebury
              </a>
              <a className="button quiet" href={REPO} target="_blank">
                See the code
              </a>
            </div>
          </div>
        </section>

        <div className="way">
          <div className="road" aria-hidden="true">
            <div className="walker">
              <Sprite art="walker" />
            </div>
          </div>

          <section id="houses">
            <div className="stop">
              <div className="side">
                <h2>See what everyone is doing</h2>
              </div>
              <div className="side">
                <p>
                  A crate with a crown is a session you started. Crates in the same color are the sub-agents it started. Where
                  they stand tells you the rest.
                </p>
              </div>
            </div>
            <ul className="houses">
              {HOUSES.map(({ sign, art, text }) => (
                <li key={sign}>
                  <div className="house">
                    <h3>{sign}</h3>
                    <Sprite art={art} />
                  </div>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="answer" className="stop">
            <div className="side">
              <h2>Answer the one that needs you</h2>
              <p>
                An agent with a question waits at the board on the town square, and your Mac sends a notification. Click it to
                open the village on that agent. Your answer goes straight to its terminal.
              </p>
              <p>
                If you left a half-written message in that terminal, Cratebury does not touch it. Permissions and sign-ins stay in
                the terminal too, where you can see exactly what you approve.
              </p>
            </div>
            <div className="side">
              <Question />
            </div>
          </section>

          <section id="install" className="stop">
            <div className="side">
              <h2>Build it on your Mac</h2>
              <p>
                There is no download yet. Cratebury is written in <a href={BLOOD} target="_blank">Blood</a>, a very young language, so these commands get Blood, build
                the app and put it in your Applications folder.
              </p>
              <Command>{INSTALL}</Command>
            </div>
            <div className="side">
              <h3>Before you start</h3>
              <ul className="needs">
                <li>A Mac with Apple silicon and macOS 15 or newer</li>
                <li>Homebrew and the Xcode Command Line Tools</li>
                <li>
                  <a href={REX} target="_blank">Rex</a>, the terminal app where your agents run
                </li>
                <li>Claude Code, Pi or omp</li>
              </ul>
              <h3>Your code stays with you</h3>
              <p>Cratebury reads your sessions on your own Mac. There is no account, and it uploads nothing.</p>
            </div>
          </section>
        </div>

        <section id="author" className="author">
          <div className="box">
            <img src={file('author.jpg')} alt="Cubist portrait of Phil, with glasses and a green hood" width={560} height={560} decoding="sync" />
            <div>
              <h2>About the author</h2>
              <p>
                I&apos;m Phil, from Québec. I run several coding agents at once (I don&apos;t have AI psychosis, YOU
                do!), and I made Cratebury to see what they are all doing without reading every terminal tab.
              </p>
              <p>
                It took no sweat, a few tears and a lot of <a href={BLOOD} target="_blank">Blood</a>.
              </p>
              <a href={AUTHOR_PAGE} target="_blank">Phillach on GitHub</a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <Woods />
        <p>
          Cratebury is open source. <a href={REPO} target="_blank">Read the code on GitHub</a>
        </p>
      </footer>
    </>
  );
}
