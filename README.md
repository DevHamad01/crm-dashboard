# Mo CRM dashboard

React 19, Vite, TypeScript, Tailwind 4, zustand, motion and dnd-kit. All data is dummy data and is saved in the browser (localStorage).

## Run

```
npm install
npm run dev
```

`npm run build` type-checks and builds to `dist/`. `npm run preview` serves that build on port 4173.

## Screens

| Route | Screen |
| --- | --- |
| `/login` | Sign in (any email and password) |
| `/` | Dashboard |
| `/contacts`, `/contacts/amara` | Contacts, contact page |
| `/pipeline`, `/deals/northwind-renewal` | Board and list, deal page |
| `/forecast` | Forecast |
| `/quotes/Q-2026-118` | Quote builder |
| `/companies`, `/companies/northwind` | Companies, company page |
| `/inbox`, `/calendar`, `/tasks`, `/reports`, `/tickets`, `/sequences`, `/invoices` | One screen each |
| `/meetings`, `/meetings/atlas-renewal` | Recordings, meeting page |
| `/settings` | Profile, notifications, team, reset demo data |

`Ctrl/Cmd + K` opens search.

## Where to change things

- Name, user and assistant label: `src/brand.ts`
- Dummy data: `src/data/`
- State and actions: `src/store.ts`. Swap these for API calls when a backend exists.
- Colours, sizes and glass styles: `src/index.css`. One spacing unit is 1px at 1440x900, and the layout scales with the window.
- Icons: edit `src/components/icon-map.json`, then `npm run icons`

## Checks

Start `npm run preview`, then run `npm run smoke` in a second terminal. It clicks through the main flows in Chrome. Set `CHROME` if Chrome is installed somewhere else.

## Credits

- Icons: Solar by 480 Design, CC BY 4.0
- Photos in `public/avatars`: Unsplash
- Font: Inter, OFL
