# F1 Interactive World

Your week is a race. On Sunday you set up your car for the coming week and pick a day or two to rest. Each day you check in in a few seconds. Your car runs a lap for each day against translucent ghost cars that are your own past weeks, and at the end of the week you see the race play out in a small, toy-like 3D F1 paddock.

Status: early development.

## Docs

- [AGENTS.md](AGENTS.md): who does what, rules for agents
- [docs/design.md](docs/design.md): the product and the technical plan
- [docs/art-direction.md](docs/art-direction.md): how it should look and how art gets checked
- [docs/SETUP.md](docs/SETUP.md): tools and repo setup
- [docs/DECISIONS.md](docs/DECISIONS.md): design decision log

## Run it

From the repo root, use Node 24 and pnpm. Run `pnpm install`, then `pnpm dev`.
The Vite app lives in `apps/web/`. Run `pnpm check` to lint, type check, test
and build all workspace apps. Run `pnpm preview` to serve the production build
at `/2026-12-02_f1-sim/`.
