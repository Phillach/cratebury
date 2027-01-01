# Contributing

Thank you for your interest in Cratebury. It is a small project that I work on in my free time, so an answer can take
some days.

## Report a problem or share an idea

Open an issue. For a problem, tell what you did, what you expected and what happened, with your macOS version and the
tool (Claude Code, Pi or omp). A picture helps a lot, but check it first: the village shows the names of your projects
and what your agents do.

Do not report a security problem in an issue. See [SECURITY.md](SECURITY.md).

## Change something

For more than a small fix, open an issue first, so that we can agree on the idea before you spend time on it.

1. Set up the project as in the [README](README.md#install).
2. Make your change. [How Cratebury works](docs/how-it-works.md) explains the code.
3. Run the tests of the packages that you changed, for example `blood test src/fleet`.
4. Look at the result with `blood run village.main -- --demo`.
5. Open a pull request that tells what changed and why, with a picture when it is visible.

Your contribution gets the MIT license of the project. New artwork becomes a part of the artwork of Cratebury (see
[ARTWORK.md](ARTWORK.md)), so only send pictures that you made yourself.
