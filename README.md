# Puzzle Block Torture challenge edition

An extension of [Block Puzzle](https://aaffffffffff123-lang.github.io/block-puzzle/), based on [the original repository](https://github.com/aaffffffffff123-lang/block-puzzle) at ec502be. The start menu links to the original game. Original notices and audio attribution are retained. No new license is asserted over upstream code or assets.

## Play

- Start or resume the classic game. Restore progress accepts the level you reached, unlocks earlier boards and never reduces your current frontier. It does not recover a previous tower or bin.
- Open the daily challenge for a board shared worldwide. Each day starts at 00:00 UTC according to the device clock. A dated link keeps that puzzle when opened later.
- Choose Challenge a friend from the title or pause menu. A friend receives the same starting pieces, independent of their progress. Share after a clear to include your elapsed time, hints and cuts. Elapsed time includes pauses. Results are local and unverified.
- Expand Progress backup under Restore progress to export or import classic level and personal bests. Files do not include visual history or ongoing moves.

## Development

Use Node.js and a local HTTP server. No runtime packages are required.

```sh
node test.cjs
node verify-levels.cjs
node build.cjs
python3 -m http.server 8842 --bind 127.0.0.1 --directory dist
```

The comparison test needs Git history including ec502be. The build copies only an explicit list of public files. Use Cloudflare CLI 1.1.0 or a compatible version with directory deployment. Verify the active account and target before releasing.

```sh
cf deploy dist --dry-run
cf deploy dist
```

The only configured custom domain is game.puzzleblocktorture.com. The site that embeds it is released separately. Standalone sharing stays on the game host. Only a parent on the approved site that acknowledges the game bridge can switch links to the separate /challenges page. Links never target the original homepage player.

Preserve the v1 puzzle mapping. Both daily dates and challenge codes must stay reproducible across deployments. Version future changes separately.
