# The World in One Day — Friday 27 November 2026 (`news-image-20261127`)

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/gamessinner666-dot/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/gamessinner666-dot/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

An archival editorial broadsheet summarizing **Friday 27 November 2026**'s world news in one crisp `1024×1024` lossless PNG image, built for the [make.fun `news-image-20261127`](https://make.fun/bounty/news-image-20261127) daily world-news competition ([join make.fun](https://make.fun/?ref=proganda)).

## Editorial Architecture

- **49 Verified Single-Day Stories** strictly from **Friday 27 November 2026**, spanning **9 world regions** (`EU`, `EA`, `ME`, `AF`, `SA`, `NA`, `LA`, `OC`, `GL`) and **18 distinct beats**.
- **13 Pure-Pictorial Archival Vector Scenes** (`#1–#3` Hero Leads + `#4–#13` Medium Cards) crafted in a unified archival print palette with zero cluttering text boxes over artwork.
- **36 Single-Story Digest Briefs** (`#14–#49`, strict `1 line = 1 story = 1 dateline`) paired with an equirectangular **World Locator Map** (`11` numbered pins + `35` colored dots + `3` off-map Global/Space chips = `49`).
- **Explicit Epistemic Provenance** (`OFFICIAL`, `CONFIRMED`, `REPORTED`, `CLAIM`) and a crimson **`DATE CHECK`** audit box listing excluded Thursday 26 Nov and scheduled 28–30 Nov events.

## Usage

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` uses Node 22 standard library modules only, validates the PNG signature, IHDR (`1024×1024`), chunk CRC-32 framing, IEND marker, and `< 1 MiB` size limit, then writes `entry.png` deterministically with mode `0o644`.

To regenerate `entry.png` from source via headless Chrome:

```bash
node scripts/generate.ts
```

## License

[MIT](./LICENSE)
