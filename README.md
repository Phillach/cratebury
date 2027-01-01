![Cratebury, in big wooden letters with crates on top. The village turns from day to night behind them.](docs/pictures/banner.png)

# Cratebury

Your coding agents' little village.

Cratebury is a Mac app that shows your Claude Code, Pi and omp sessions as little wooden crates in a pixel art village.
Each crate walks to the house for the work it is doing, so one look tells you who is busy, who is done and who needs you.

**[Try it in your browser at cratebury.com](https://cratebury.com)**

![The village with its houses, and crates at work](docs/pictures/village.png)

## What you see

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

A crate with a crown is a session you started. Crates in the same color are the sub-agents it started.

## Answer from the village

When an agent needs you, your Mac sends a notification. Click it, and the village opens on that agent. Your answer goes
straight to its terminal. Permissions and sign-ins stay in the terminal, where you can see exactly what you approve.

![A crate with a question, and its answers in the panel](docs/pictures/question.png)

At night, the lights go on.

![The village at night](docs/pictures/night.png)

## Install

There is no download yet, so you build the app yourself. You need:

- a Mac with Apple silicon and macOS 15 or newer
- [Homebrew](https://brew.sh) and the Xcode Command Line Tools (`xcode-select --install`)
- [Rex](https://www.superlogical.com/rex), the terminal app where your agents run
- Claude Code, Pi or omp

```sh
curl -fsSL https://blood-lang.org/install.sh |
  BLOOD_VERSION=0.0.30 sh
brew install lld
git clone https://github.com/Phillach/cratebury.git
cd cratebury
scripts/build-app.sh --install
```

The last command builds Cratebury, puts it in your Applications folder and starts it. Allow notifications when macOS
asks. To update, run `git pull` and the last command again. To remove it, quit the app and move it to the Trash.

Cratebury is written in [Blood](https://blood-lang.org), a very young language, so it needs exactly this version.

## Your code stays with you

Cratebury reads your sessions on your own Mac. There is no account, and it uploads nothing.

## Take part

Found a problem or have an idea? Open an issue, or read [CONTRIBUTING.md](CONTRIBUTING.md) first.
[How Cratebury works](docs/how-it-works.md) explains the code.

## License

The code has the [MIT license](LICENSE). The name and the artwork are not included, see [ARTWORK.md](ARTWORK.md).
