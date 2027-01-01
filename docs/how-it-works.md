# How Cratebury works

This page is for people who want to understand or change the code. To install the app, see the [README](../README.md).

## Places

| Place | Stage | Steps |
|---|---|---|
| Library | Explore | Read, search, look on the web, MCP tools |
| Workshop | Make | Edit files |
| Mill | Run | Run commands and scripts. The wheel turns while an agent works there |
| Greenhouse | Check | Test, lint, typecheck, build |
| Post office | Deliver | `git` and `gh` |
| Town square | Coordinate | Plan, start agents, wait for your next message |
| Question board | Needs you | A question, a permission or a sign-in |
| Inn | Rest | No activity |

## Run without the app

```sh
scripts/build-page.sh                # build the page (public/village.wasm)
blood run village.main               # live view of your agents: http://127.0.0.1:4777
blood run village.main -- --demo     # scripted demo fleet, no real agents needed
```

Open `/?demo` for the demo in the browser, and add `&hour=22` to see a fixed time of day.
Drag to move the view, scroll to zoom, and press Escape to go back to the whole village.
`--port N` or `PORT` sets another port, and `--any-port` takes a free one when it is in use.
The server listens only on `127.0.0.1`, because the transcripts contain private code. It answers only
requests for `127.0.0.1` or `localhost`, so other host names get a 403.

## Desktop app

```sh
scripts/build-app.sh             # build "dist/Cratebury.app"
scripts/build-app.sh --install   # build, replace the app in /Applications, and start it
```

The app runs the same server as a child process (on port 4778, or a free port when 4778 is in use),
starts it again if it stops, and shows the village in its own window. It adds:

- **Menu bar crate:** the lid is open when agents work. The title shows the counts, for example
  "3 · 1 waiting". The menu lists what waits for you and the active projects, and has
  "Start at login". If you use a menu bar manager (Hidden Bar, Ice, Bartender), move the crate out of
  the hidden section.
- **Notifications:** when an agent or a main session starts to wait for you. Click it to open
  the village on that agent, in its project, where you can answer it.
- **Sound:** notifications play a robotic "woah-woah" (`build/sounds/woah.aiff`).
  `src/desktop/make_sound.blood` makes it, with no outside audio.
- **Shortcut:** Control-Option-V shows or hides the window.
- Closing the window keeps the app in the menu bar. Quit it from the menu.

Run only the copy in Applications. If macOS registers other copies with the same app ID (the one
in `dist`, or one on a mounted DMG), notifications can show a blank icon. Remove them with
`lsregister -u <path>` (in `/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/`).

The build is signed ad hoc, which is enough on your own Mac and is necessary for notifications. To
share the app, sign and notarize it with an Apple Developer ID.
`CRATEBURY_CAPTURE=<file.png>` makes the app save a picture of its window, for tests.

## Answer your agents

Select a crate to see its question, and answer it in the details panel.

- **Questions with options** (Claude Code and omp): choose an option or write your own answer, then press "Send answer".
  The village fills in the form in the terminal with the keys that you would press. It looks at the screen before and after
  each key, and stops when something is different than expected.
- **Questions in plain text** (all agents): the panel shows the last message of a session that waits, with a reply box.
  Command-Enter sends. When you have an unfinished text in the terminal, the village does not send anything.
- **Cards** (omp): say yes or no to each card, or leave it out, and add a note when you want.
- **Only in the terminal:** permissions, sign-ins, and the question form of Pi.

The village can only write to sessions in Rex.

## Projects, worktrees and main sessions

The village discovers main Claude Code, Pi and omp sessions directly from Rex, including while tools
run in the foreground. It shows those sessions, the agents they started, and their projects.
When you close a Rex session, its mayor, its agents and its project leave the village.
After the first successful Rex snapshot, the village shows only sessions in Rex. This filter stays
active during failures and after an empty snapshot. If a snapshot fails, the last successful data
stays visible for less than 10 seconds from that success. At 10 seconds, it expires. Repeated
failures do not extend this interval. A successful empty snapshot clears the old data at once.
Before Rex has answered successfully, the village falls back to live legacy metadata, including
sessions outside Rex. The village finds `rex` in the Rex app when `PATH` does not have it, so it
also works when you open the desktop app from the Dock.

- **Other projects:** each project (git repository) with activity has its own village. Buttons at the top
  lead to the other projects. A button is yellow when something there waits for you.
- **Worktrees:** all worktrees of a project share one village. When more than one worktree is
  active, each crate carries a flag in the color of its worktree. The "Worktrees" panel lists them
  with their branch and counts. Click a line to show only that worktree.
- **Mayors:** each main Claude Code, Pi or omp session is a crate with a crown. When explicit
  transcript data is available, it walks to the place of its last tool call, like the subagents.
  It goes to the town square when it waits for your next message. It shows the live status
  that its main process reports to Rex, and uses its pane or metadata to describe its task. Its panel
  lists the agents it started. "Go to this pane in Rex" focuses its pane and brings the Rex app to the
  front. To switch the Rex window to another session, turn on Remote Control in the Rex settings
  (General).

| Mayor state (from Rex) | Face and place |
|---|---|
| `working` | Working, at the place of its last tool call (same rules as the subagents) |
| `blocked` (permission, question, auth) | Needs an answer, at the question board |
| `done` | Happy, "Your turn", on the town square |
| `idle` | Asleep, at the inn |
| `error` | Stopped, on the town square |

## Pi

The village finds main Pi sessions from Rex process data and reads their valid root status from
Rex. A Pi mayor does not need an extension or legacy fleet metadata. It stays visible while a tool
runs in the foreground, if Rex still reports the main Pi process in the pane's process chain.

Existing legacy metadata can add an explicit transcript and subagents for a matching live session.
Without it, the mayor has no transcript history or linked subagents. The village does not search
native Pi transcripts by folder or modification time. The details of a crate show the logo of its
tool (Claude, Pi or omp).

## omp

The village finds main omp sessions from Rex. It reads the transcript that the omp process has open, so
an omp mayor shows its steps, its model and its subagents. Each step shows the short description that
omp gives with its tool calls. When no transcript is open, the mayor shows only its live status.

## Spawning

When an agent starts a subagent, the new crate jumps out of its parent: the parent opens its lid
and straw flies, the new crate flips through the air, lands next to it, and walks to its
place. When its work is done, it walks back and flips into the straw again. The parent is the agent whose transcript has the `Agent` tool call that matches the new
agent's `toolUseId`. When that agent is not in the village (for example because of a worktree
filter), the crate jumps out of its mayor. When there is no mayor either, it comes out of the inn.

Add `&timescale=0.25` to the URL to see all animations in slow motion.

## Where the data comes from

- Rex: `src/fleet/rex_snapshot.blood` reads every Rex session, pane, foreground process, ancestors,
  terminal child process, status and title in one `rex do` call, at most one time every 2 s.
  The main harness can be an ancestor or the terminal child while a tool owns the foreground.
- Optional legacy metadata: `~/.claude/sessions/<pid>.json` and
  `~/.pi/agent/fleet/sessions/*.json` link matching live processes to explicit session IDs and
  transcript data. Existing agent metadata links subagents to those main sessions. Metadata is
  not required to discover a mayor in Rex. Sessions outside Rex show only before the first
  successful Rex snapshot, without a pane button.
- `git rev-parse --git-common-dir` groups worktrees under their repository.

The server reads `~/.claude/projects/*/*/subagents/agent-*.meta.json` and the tail of the
`.jsonl` transcript next to each file, one time each second, and sends changes over SSE.

| State | Rule | Place |
|---|---|---|
| Working | No `finished` in the meta file, and the transcript changed in the last 3 min | The place of the last tool call |
| Asleep | No `finished`, and no change for 3 min or more | Inn |
| Needs an answer | `finished`, and the report starts with `BLOCKED` | Question board on the town square |
| Done | `finished` | Jumps back into the box of its parent |
| Stopped | `finished` with an API error and no report | Town square |

An agent with a tool call that has no result yet stays "Working" for up to 1 h, so long tests do not show as asleep. Done and stopped agents stay for 45 min. Questions stay for 6 h. Agents with no change for 6 h are not shown.

When one message has several tool calls at the same time, the last one sets the place.
A command that starts with `cd <folder> &&` is sorted by the command after it.

Crates never walk through each other. They wait, or walk around the other one.

A crate stays at least 6 s at a place before it walks to the next one, so fast tool changes do not
make it walk all the time.

## Code

- `src/model`: the state that the server sends, with the colors, names and places.
- `src/fleet`: reads the transcripts, Rex and git, and turns them into that state. `demo_cast.blood` has
  the demo fleet.
- `src/village`: the server program: static files, SSE stream, pane focus.
- `src/pixel`: the village as pixel art: the pictures, the land, the roads, and the crates with their routes
  and jumps. It paints one small picture, 30 times in a second.
- `src/scene`: the page, compiled to WebAssembly: the view, the labels, the panels and the text box.
- `src/desktop`: the macOS app.
- `src/site`: the demo fleet and the pictures for the website, compiled to WebAssembly.
- `website`: the website, with Next.js.
- `public/village.js`: shows the picture in whole device pixels and gives the WebAssembly module access to the page. It has no logic of its own.

The website shows the page of the app with the demo fleet, which runs in the browser there. After a change to the
village, `scripts/build-site.sh` copies the page, the demo and the pictures into `website/public`. They are in git, so
that the website builds without Blood.

```sh
cd website
npm install
npm run dev
npm run build    # plain files for any host, in website/out
```

Add `SITE_BASE=/folder` when the host serves the site from a folder.

```sh
blood test src/fleet    # test one package
blood check             # also reports 7 errors inside Blood's own objc package, which the app does not use
```
