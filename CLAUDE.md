# XER Viewer

Read-only viewer for Primavera P6 `.xer` exports that looks and behaves like
P6's Activities view. Ships as ONE self-contained HTML file that recipients
open in any browser: no install, no server, no network (except the update check). Schedule data never
leaves the user's machine. The goal is to replace sending PDF printouts.

Successor to the PySide6 app in `../xerViewer` (reference for features and
WBS colours; don't copy its bugs, e.g. it shows planned dates, not current).

## Reference docs (read the relevant section before changing that area)
- `docs/xer-format.md`: XER tables and fields, current dates, durations, calendars,
  driving relationships, resources, activity codes, UDFs. Read for any `src/xer/*` work.
- `docs/ui-behaviour.md`: grid/Gantt scroll sync, WBS bands, selection, sorting, Gantt,
  bottom panel and Resource Usage, menus, filters, Excel export, review comments, update check.

## Commands
- `npm run dev`: dev server. Drop a .xer on the page, or open
  `http://localhost:5173/?file=/tests/fixtures/sample.xer` to auto-load the fixture.
- `npm run build`: typecheck + build `dist/xer-viewer-v<version>.html` (everything inlined).
  The version is `package.json` `version`, also shown as `__APP_VERSION__` (Help > About,
  welcome screen, Excel Export Info). Bump it for each release and add a section to
  `CHANGELOG.md` (Changed / Added / Fixed; Help > What's New shows it, so each bullet
  needs a bold lead and a first sentence that stands alone); the release tag is `v<version>`, its notes
  follow that section, and the asset keeps the versioned file name.
- `npm run release -- -m "<commit message>"`: when the user says "Release vX", after bumping
  `package.json` and adding the dated CHANGELOG section. It checks version/changelog/tag,
  refuses files outside the project's source and docs (never commits .xer), runs tests and
  build, commits, pushes, creates the GitHub release with the changelog notes and the asset,
  and prints one summary line. `--dry-run` does the checks, tests and build only. Without
  `-m` it releases what is already committed. npm on Windows cuts an argument at its first
  newline, so give one `-m` per paragraph (subject, body, Co-Authored-By) or `-F <file>`.
- `npm test`: Vitest (parser/model). `tests/real-files.test.ts` also parses any
  `*.xer` in the project root and is skipped when there are none.
- `npm run typecheck`

## Stack
- TypeScript (strict), no UI framework. Vite + vite-plugin-singlefile.
- No runtime dependencies without asking. No CDN links, no fetch() of remote
  URLs: the build must work offline from file://. The one exception, asked for by the
  user, is the update check (`src/ui/update.ts`, see docs/ui-behaviour.md). It must never
  send anything about the schedule or the user.
- Light theme only (P6 has no dark mode).

## File map
- `src/xer/` (no DOM; runs under Node in tests): `parse.ts` (bytes -> tables, `decodeXer`
  for Windows-1252), `model.ts` (tables -> Schedule), `format.ts` (durations, dates, lag),
  `columns.ts` (grid columns; add fixed ones to `COLUMNS` with a `group`; `scheduleColumns()`
  adds code and UDF columns; look columns up via `ViewState.columns`, not `COLUMN_BY_KEY`),
  `calendar.ts`, `rows.ts` (tree -> visible rows), `filter.ts`, `usage.ts` (resource
  spreading), `xlsx.ts` (hand-written .xlsx), `compare.ts` (baseline; rides in
  `ColumnContext.cmp`), `trace.ts`, `clipboard.ts`, `health.ts` (Schedule Check),
  `reports.ts` (extra Excel sheets), `text.ts` (file HTML -> plain text; never render file
  HTML), `changelog.ts` (What's New), `group.ts` (Group By bands: Wbs-shaped nodes with
  `group` set; use `this.shown()` for what's on screen), `comments.ts` (comment model, merge).
- `src/ui/app.ts`: the App class (state, layout, loading, rows and selection, columns,
  bottom panel, keys, drop, prefs). Its members are public for the `app-*.ts` modules,
  which hold plain functions taking `app`: `app-menus.ts` (menu bar, toolbar items,
  header and row menus), `app-comments.ts`, `app-filters.ts` (applyFilter, status note,
  header funnel, checks, trace), `app-export.ts` (Save Viewer, Excel, copy),
  `app-baseline.ts`, `app-shared.ts` (Prefs, defaults, small helpers).
- Other `src/ui/`: `grid.ts` (virtualized tree grid), `gantt.ts` (canvas), `relations.ts`,
  `search.ts`, `menu.ts`, `toolbar.ts` (call `refresh()` when a button's state changes),
  `columns-dialog.ts`, `group-dialog.ts`, `column-filter.ts`, `filter-menu.ts`, `dom.ts`, `theme.ts`, `help.ts`
  (User Guide, shortcuts, About), `details.ts`, `resources.ts`, `spreadsheet.ts`,
  `changes.ts`, `health.ts`, `comments.ts`, `calendars.ts`, `table-select.ts`, `update.ts`.
- `src/embed.ts`: Save Viewer with Schedule (gzip + base64 into the page captured at
  startup; comments in `<script id="xer-comments">`, baseline in `<script id="xer-baseline">`).
- `src/features.ts`: feature flags; check them, don't delete features. `src/main.ts` starts
  the app; `src/xer/index.ts` loads a file; `src/styles.css` holds all the CSS.
- `tests/fixtures/sample.xer`: generated by `node scripts/make-fixture.mjs`
  (edit the script, not the .xer)

## Must-knows
- Grid and Gantt share `ROW_HEIGHT` and `HEADER_HEIGHT` and use `overflow: scroll`;
  change them together. Scroll sync swallows its own echo; no rAF "syncing" flags. Grid rows
  are reused: never re-create the row under the mouse on mousedown. (Details in docs.)
- XER encoding is Windows-1252. Durations/float/lag are hours. Show `task_code`, never
  `task_id`. Current dates are not `target_*` (Planned). (Details in docs.)
- Selection is amber, never blue (WBS bands are blue). Match P6's look; don't invent.
- Comment text is user content: always escape it (`esc`) and keep `serializeComments`
  escaping "<" so a comment can't close the script tag. Comments never go into the .xer.

## Rules
- Must stay smooth at 20k+ activities: grid and Gantt render only visible rows.
- Every parsing bug fix gets a test (add rows to the fixture if needed).
- Read-only: never write or modify .xer files.
- Never commit real client schedules (`*.xer` is gitignored except fixtures).
- No exports (other than Excel), printing or cloud features unless asked.
- When you add or change something users can do (a menu item, shortcut, panel,
  filter or setting), update the User Guide and shortcuts in `src/ui/help.ts` and the
  README in the same change.
- When behaviour described in `docs/` changes, update that doc in the same change.
