# Bin Days

Which bins go out, and when, for an Australian street address.

Type an address into the website, or send it to the API, and get the next collection day and the bins to put out. The answer has the same shape for every council.

**Try it:** https://bindays.au

## Quick start

You need Node 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000, or ask from the command line:

```bash
npm run cli -- "833 Southport Nerang Road, Nerang QLD"
```

```
833 Southport Nerang Road, NERANG 4211  (City of Gold Coast)
2026-11-10 → 2026-11-23

2026-11-16  Monday     General waste, Green organics
2026-11-23  Monday     General waste*, Recycling

* projected from the regular cycle. Public holidays may shift these.
```

## API

| Endpoint                             | Returns                                         |
| ------------------------------------ | ----------------------------------------------- |
| `GET /v1/collections?address=<text>` | Collection days and bins for that address       |
| `GET /v1/calendar.ics?address=<text>` | The next year of collection days as a calendar feed |
| `GET /v1/councils`                   | The councils supported so far                   |
| `GET /v1/coverage`                   | A map (GeoJSON) of the areas those councils cover |
| `GET /v1/stats`                      | How often those councils collect each bin, by state |
| `POST /mcp`                          | The same lookups as an MCP server, for AI assistants |

The figures behind `/v1/stats` are also a page, [/data/bin-collections](https://bindays.au/data/bin-collections), with a CSV download under CC BY 4.0.

`/print?address=<address>` is a printable bin calendar for the fridge, or to save as a PDF: choose 1, 3, 6 or 12 months, a calendar or a list of dates, colour or ink saver, the first day of the week, A4 or Letter, and a title.

On the website, `/address/<address>` opens straight on that address's bins, so a result can be shared as a link.

`/v1/collections` also takes `date=YYYY-MM-DD`, or `from` and `to` for a range. Without them you get the next two weeks.

`/v1/calendar.ics` is for calendar apps to subscribe to, so the calendar keeps itself up to date. Add `reminder=18` for a reminder at 6 pm the evening before each collection. The website's "Add to your calendar" buttons use it.

```jsonc
{
  "address": { "matched": "833 Southport Nerang Road, NERANG 4211" },
  "council": { "id": "qld/gold-coast", "name": "City of Gold Coast" },
  "next": {
    "date": "2026-11-16",
    "weekday": "Monday",
    "bins": [
      { "type": "general", "name": "General waste", "colour": "red", "confidence": "confirmed" },
      { "type": "organics", "name": "Green organics", "colour": "lime", "confidence": "confirmed" }
    ]
  },
  "days": [ /* every collection day in the range, same shape as "next" */ ],
  "services": [ /* each bin and how often it is collected */ ]
}
```

The full reference, with every field and error, is the interactive documentation at [`/docs`](https://bindays.au/docs).

## Where it works

Over 200 councils so far, in every state and the ACT. The site counts them itself, from the council list.

## Project layout

```
src/
  core/         dates, schedules, address parsing, caching
  geo/          turning an address into a location, and a location into a council
  platforms/    adapters for systems that many councils share
  councils/     one small file per council
  places/       facts about each state, council and suburb: tips, refund points, waste figures, homes
  api/          the HTTP API and the website's pages
web/            the website (React), built into public/
test/           unit tests, plus live tests against the real council services
```

Each place page's facts come from open data, built into `src/places/*.generated.ts` by a script. Re-run the one whose source has changed:

| Command | Source | How often |
| --- | --- | --- |
| `npm run build:facilities` | Geoscience Australia waste facilities (CC BY 4.0) | When GA updates it, or after adding councils |
| `npm run build:refund-points` | Each container deposit scheme's refund point map (not Victoria's, whose terms don't allow it, or the NT's) | Monthly |
| `npm run build:waste-stats` | NSW EPA and EPA Victoria council waste surveys (CC BY 4.0) | Yearly; update the file addresses in the script |
| `npm run build:census` | ABS 2021 Census (CC BY 4.0) | After adding councils; the 2026 Census from about 2027 |

State facts (levies, schemes, rollouts) are kept by hand in `src/places/states.ts`; check them each 1 July.

More detail:

- [How it works](docs/how-it-works.md)
- [Adding a council](docs/adding-a-council.md)
- [Configuration and deploying](docs/deploying.md)

## Contributing

Contributions are welcome, and the most useful one is a new council.

1. Check [PROGRESS.md](PROGRESS.md) to see what is already covered and what is wanted.
2. Follow [Adding a council](docs/adding-a-council.md). If the council uses a platform we already support, it is a few lines of configuration.
3. Before opening a pull request, run:

   ```bash
   npm test
   npm run typecheck
   npm run lint
   ```

4. If you changed anything in `web/`, run `npm run build:web` and commit the `public/` folder with it.
5. If you added or renamed a guide, a "which bin" item or a council, run `npm run build:covers` (it needs Chrome) to draw its share image, then `npm run build:web`. After `npm run build:bins` changes a council's bins, redraw with `npx tsx scripts/build-covers.ts --all`.

Found a wrong bin day, or an address that should work and doesn't? [Open an issue](https://github.com/dan-garden/bin-days/issues) with the address and the council.

## Licence

[MIT](LICENSE.md). Made by [Dan Garden](https://github.com/dan-garden).
