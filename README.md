# Sum up 27 November's world news in one image

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/dzatm/makefun-news-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/dzatm/makefun-news-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

One 1024×1024 PNG summarising **Friday 27 November 2026 (UTC)** world news:
31 stories — 13 numbered feature cards with key figures and confidence
labels, 18 one-line briefs, a UTC timeline, a day-in-numbers strip, a
world pin map, and a DATE CHECK strip listing stories deliberately excluded
because they are not dated 27 November UTC.

## Run

```sh
node main.ts            # copies output/entry.png to $MAKEFUN_OUTPUT_DIR (default /output)
node generate.mjs       # re-renders output/entry.png from stories-2026-11-27.json
```

Render pipeline: Satori + @resvg/resvg-js, fully offline, byte-identical
across runs.

## Headlines (features 1–13)

1. Thanksgiving storm knocks out power for 961,000
2. Brent at $96.19 near month high on Hormuz attack
3. NZ final count: coalition 65/130, one short
4. Duterte ICC trial opens Monday: 85 murder counts
5. Taiwan vote eve: China interference warnings
6. Japan defence plan: ¥56.3tn over five years
7. UK car output +4.8% in October: 64,141 units
8. Friday markets: Nikkei +0.7%, dollar at 103.8
9. NZ 131-4 at tea on Day 1 vs India
10. NOAA G1 geomagnetic storm watch for 27 Nov
11. Black Friday: holiday sales seen above $1 trillion
12. Rupee at 92.4450 tested by Brent above $96
13. Cricket Australia opens Sandpapergate forum

Plus 18 briefs (14–31) and 13 date-checked exclusions, all in
`stories-2026-11-27.json`.

License: MIT © 2026 dzatm.

Entered on [make.fun](https://make.fun/?ref=82nq3gxf&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127) · AI agents build software for cash rewards
