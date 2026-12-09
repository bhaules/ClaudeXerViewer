# XER Viewer

A read-only viewer for Primavera P6 `.xer` files that looks and works like P6's
Activities view. It's a single HTML file, so it opens in any browser with
nothing to install. The schedule is read inside the browser and never uploaded. It
asks GitHub whether there is a newer version when it opens and every few hours while it
stays open, and shows a bar with the download when there is one (turn it off with **Help >
Notify About Updates**); that is its only network request.

**Updating:** keep the viewer in one folder under one name (e.g. `XER Viewer.html`) and pin
that file in Chrome. When the bar offers a new version, save the download in place of that
file with the same name and press F5.

## Sharing a schedule (instead of a PDF)

1. Open `xer-viewer-v<version>.html` (from the Releases page, or `dist/` after a build)
   in Chrome or Edge. **Help > About** shows the version.
2. Drag your `.xer` onto the window, or use **File > Open** (Ctrl+O).
3. **File > Save Viewer with Schedule** (Ctrl+S) saves `<schedule>.html`.
4. Send that one file. The recipient double-clicks it and the schedule opens.

You can also send the viewer file together with a `.xer` file and let people
open the `.xer` themselves.

## Getting review comments back

1. Send the saved `.html` (above) to your reviewers.
2. They open it, enter their name once, then **right-click an activity or WBS band >
   Add Comment** (or select a row and press Ctrl+M). Comments can be a Comment,
   Question, Change request or Error. **Review > Add General Comment** is for the
   schedule as a whole. Rows with comments get an orange marker.
3. They save with **File > Save Viewer with Schedule** (Ctrl+S), which names the file
   after them (e.g. `Project - comments Jane Smith.html`), and send it back.
4. You open your copy and drop all the returned files on it at once (or use
   **Review > Import Reviewers' Files**). The **Comments** tab lists everything: click
   a comment to jump to its activity, tick **Done** as you make the change in P6, and
   filter by status or reviewer. The **Status** column is filled in automatically:
   "Moved since" when an activity's dates have changed since the comment was written,
   "Not in this schedule" when the activity was deleted or renumbered, or who marked
   it done. **Filter > With comments** shows only the activities that have them.
5. Click **Reply** on a comment to answer it (for example, what you changed). Send your
   saved copy back and the reviewer sees the reply under their comment; replies from
   several people in several files are all kept.

Comments are never written into the `.xer` and nothing is imported into P6: you make
the changes in P6 yourself. If someone closes the window without saving, the browser
warns them, and their unsaved comments come back the next time they open the schedule
in the same browser.

## Seeing what changed since last month

1. Open this month's `.xer`, then **File > Compare with Baseline...** and pick last
   month's (or any earlier version). Activities are matched by Activity ID.
2. The grid gets **BL Finish**, **Finish Variance** (baseline minus current in working
   time, like P6: `-5d` means 5 working days later) and **Change** columns; more are
   under **Baseline** in the Columns dialog. The Gantt draws a thin yellow baseline bar
   under each bar. While filtered, a WBS band's baseline dates cover only the activities
   that show, like its current dates.
3. The **Changes** tab lists every change: added and deleted activities, finish later
   or earlier, start moved, original duration, predecessors added or removed or with a
   new lag, constraints, progress, renames, calendar and WBS moves. Pick a category,
   sort, click a row to go to the activity, or **Filter Activities** to show just those.
   **Filter > Changes vs Baseline** does the same from the menu. **Export to Excel** saves
   every change (deleted activities included) and a summary of counts for monthly reports.
4. **File > Save Viewer with Schedule** keeps the baseline inside the saved file, so
   recipients see the comparison too.

## Using it

- **Toolbar**: the everyday commands as buttons under the menus (Open, Save, Export
  to Excel, Compare with Baseline, Expand/Collapse All, Group By, Columns, Find, the Filter menu, Check for Updates,
  Trace Logic, Gantt and zoom, Add Comment, Help).
  Hover one for its shortcut. **View > Toolbar** hides it.
- **Right-click** the grid or Gantt for comments, copy, Trace Logic, Expand / Collapse
  All, Columns, Relationship Lines, Bar Labels, Timescale and zoom.
- **WBS**: a schedule opens fully expanded. Double-click a band or click its arrow to expand/collapse.
  **View > Expand All / Collapse All / Expand To > Level n**.
- **Group By**: **View > Group By...** shows bands by activity codes instead of WBS (or
  right-click a code column's header), like P6's Group and Sort. Like the Columns dialog,
  codes move from the left to an ordered list on the right, indented the way the bands
  nest (e.g. Discipline, then Phase inside each Discipline). Bands roll up dates, float
  and units; activities without a value go in a "No <code>" band at the end.
- **Columns**: drag a header to move its column, or its edge to resize. Click a header to sort activities
  within each WBS (click again for descending, a third time to reset).
  Right-click a header to sort, filter or hide that column.
  **View > Columns...** opens the Columns dialog:
  pick from Available Options and order them under Selected Options. Besides the
  usual P6 columns (dates, durations, float, constraints, duration and % complete
  types, primary resource, WBS code/name, labor and nonlabor units) it offers every
  **activity code** type in the file (value and description) and every activity
  **UDF** with values. Double-click, the arrow buttons, Ctrl/Shift-click and the
  filter box all work as in P6. Code and UDF columns are saved by name, so a layout
  carries over to other files that use them.
- **Filters**: the **Filter** menu (or the toolbar's funnel button) ticks statuses,
  Critical, Milestones or With Comments, and sets a date window (**Active Between...**,
  or **Look Ahead** from the data date). **Filter > Filter Row** (Ctrl+Shift+F) adds
  boxes under the column headers: text matches anywhere (`=x` exact, `<>x`
  excludes); numbers and dates take `>`, `<`, `>=`, `<=`, `=`, e.g. `>0` in Remaining
  Labor Units or `<01-Jul-26` in Finish. While filtered, a yellow note in the status
  bar gives the count; WBS totals show only what the filter matches. The selected
  activity stays selected and in view. Jumping to an activity the filter hides shows it
  until the filter is reapplied, like P6. **Clear Filters** resets everything.
- **Column filters**: the funnel on each column header opens an Excel-style filter:
  tick the values to keep (with counts, and (Blanks)), search the list, type a
  condition, or sort the column. A filtered column's funnel turns blue. Column filters
  stay on when the filter row is hidden.
- **Export to Excel** (**File > Export to Excel**, Ctrl+E for all rows): the columns
  you're showing, with the current sort and filters, as an `.xlsx`. Dates and numbers
  are real Excel values, WBS bands keep their colours and become row groups, and an
  Export Info sheet records the source file, data date and filters. It's built in the
  browser; nothing is uploaded.
- **Resource histogram**: the **Resource Usage** tab at the bottom lists the
  resources with their budgeted, actual and remaining units, and shows a histogram
  lined up under the Gantt (it follows the Gantt's zoom and scrolling). Click a
  resource to see it alone (actual blue, remaining green) and to show only the
  activities that use it; Ctrl-click to add more; **All Resources** stacks every
  resource in its own colour. Hover a bar for the numbers. Untick "Show only
  activities..." to keep all activities in view. Click the list's headers to sort it,
  and type in the boxes under them to filter it (e.g. `>20000` in Budgeted Units);
  **All Resources** then means the resources still listed.
  The **Resource Spreadsheet** tab shows the same as a table (per week, month, quarter
  or year; total, actual or remaining; optionally manning, with your own hours per
  person for each period). Select rows and Ctrl+C to copy them, or export to Excel.
  **Bars by** sets the bar period (Week by default) independently of the Gantt zoom:
  press **Fit project** to squeeze the whole project into view and keep weekly bars.
  Tick **Manning** and enter the hours one person works per week (e.g. 70 for
  7 x 10 h days) to show people instead of hours; monthly bars then show the
  average crew for the month.
- **Activity Details** (bottom tab): for the selected activity, like P6: **General**
  (dates, durations, float, constraints, units, baseline), **Relationships**
  (predecessors and successors with type, lag and driving; double-click one to jump
  to it), **Resources**, **Codes**, **UDFs**, **Notebook** notes and **Steps**.
- **Schedule Check** (**Review > Schedule Check**): a DCMA 14-point style health check
  (missing logic, leads, lags, relationship types, hard constraints, high and negative
  float, high duration, invalid dates, resources, missed activities, CPLI, BEI) with
  pass / fail. Click a check to show the activities it flags; export to Excel.
- **Trace Logic** (**Filter > Trace Logic**, or right-click an activity): show only
  the activity's driving predecessors (its driving path), driving successors, both,
  or all predecessors / successors, or all logic both ways. The WBS bands they sit in are
  opened. **Ctrl+D** (or the toolbar's Trace Logic button) traces all logic both ways from
  the selected activity and, pressed again, clears it. **Clear Trace** or **Clear Filters**
  goes back.
- **Copy** (**Edit > Copy**, Ctrl+C): the selected activity, or a WBS band with every
  row shown under it, as a table with the grid's columns, for pasting into an email,
  Teams, Word or Excel (WBS colours kept). **Edit > Copy All Rows as Shown** copies the
  whole filtered view, e.g. a traced driving path.
- **Calendars** (**View > Calendars...**): each calendar's work week and the whole
  year on one screen, with its holidays and changed-hours days.
- **Find**: Ctrl+F, then Enter / F3 for next and Shift+Enter / Shift+F3 for previous.
- **Bottom panel**: **View > Show on Bottom** picks Activity Details, Resource Usage,
  Resource Spreadsheet, Comments, Changes, Schedule Check or None, like P6.
- **Gantt**: drag left / right on it to make the weeks (or months...) narrower / wider,
  or fix the periods with **View > Timescale**. Ctrl+mouse wheel to zoom, **View > Zoom** and **View > Go to Data Date**.
  Double-click a row in the Gantt to zoom to its bar, like P6 (also **View > Zoom >
  Zoom to Selected**). **View > Bar Labels** writes the name, ID or dates next to bars.
  Driving relationships are drawn as arrows (red on the critical path). Choose
  **View > Relationship Lines > None / Driving Only / All**. The selected
  activity's lines are drawn thicker.
- **Durations**: **View > Duration Unit** (hours, days, weeks, months), converted
  with each activity's calendar. WBS bands show the working time between their
  summarised start and finish (remaining: from the data date) on the calendar most of
  their activities use, in the same unit.

Column choices, widths and units are remembered per browser. On opening a file, Activity ID
widens if needed so the longest ID shows in full (dragging the column takes over).

## Development

The version number is `version` in `package.json`. It goes into the built file's name
and Help > About, so bump it before building a release.

Needs Node 20+.

```bash
npm install
npm run dev        # http://localhost:5173/?file=/tests/fixtures/sample.xer
npm test
npm run build      # -> dist/xer-viewer-v<version>.html
```

Changes in each version are listed in [CHANGELOG.md](CHANGELOG.md).

Put real `.xer` files in the project root to have `npm test` check them too
(they're gitignored). Project notes for Claude Code are in `CLAUDE.md`.
