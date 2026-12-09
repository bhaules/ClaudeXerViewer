// View > Group By: bands by activity code value instead of WBS, like P6's Group and Sort.
// With several codes the bands nest (e.g. Discipline, then Phase inside each Discipline).
// The bands are Wbs-shaped (flagged with `group`) so the grid, Gantt, rollups, filters,
// copy and Excel export treat them like WBS bands. Activities keep their real WBS.
import { EMPTY_WBS, type Activity, type ActivityCodeType, type Schedule, type Wbs } from "./model";

export interface Grouping {
  /** The code types, outermost first. */
  types: ActivityCodeType[];
  /** The outer bands, in code dictionary order; activities without a value come last. */
  roots: Wbs[];
  /** The innermost band each activity is in (for revealing an activity). */
  bandOf: Map<Activity, Wbs>;
}

/** Id part for activities that have no value for the code. */
const NONE = "none";

interface Entry {
  band: Wbs;
  seq: number;
  /** Child bands by value id (only for levels above the innermost). */
  sub: Map<string, Entry>;
}

export function groupByCode(s: Schedule, types: ActivityCodeType[]): Grouping {
  const top = new Map<string, Entry>();
  const bandOf = new Map<Activity, Wbs>();
  // A band's remaining duration is counted from the data date, which comes from its project.
  const project = s.projects[0] ?? null;
  for (const a of s.activities) {
    let level = top;
    let parent: Wbs | null = null;
    let entry: Entry | undefined;
    for (let depth = 0; depth < types.length; depth++) {
      const type = types[depth];
      const v = a.codes.get(type.id);
      const key = v ? v.id : NONE;
      entry = level.get(key);
      if (!entry) {
        const id = `${parent ? parent.id + "/" : "group:"}${type.id}:${key}`;
        const band: Wbs = {
          ...structuredClone(EMPTY_WBS),
          id,
          project,
          parent,
          level: depth,
          code: v ? v.value : "",
          fullCode: v ? v.value : "",
          name: v ? v.description || v.value : `No ${type.label}`,
          group: type,
        };
        entry = { band, seq: v ? v.seq : Number.MAX_SAFE_INTEGER, sub: new Map() };
        level.set(key, entry);
      }
      parent = entry.band;
      level = entry.sub;
    }
    if (!entry) continue;
    entry.band.activities.push(a);
    bandOf.set(a, entry.band);
  }
  const order = (m: Map<string, Entry>): Wbs[] =>
    [...m.values()]
      .sort(
        (x, y) =>
          x.seq - y.seq ||
          x.band.code.localeCompare(y.band.code, undefined, { numeric: true, sensitivity: "base" }),
      )
      .map((e) => {
        e.band.children = order(e.sub);
        return e.band;
      });
  return { types, roots: order(top), bandOf };
}

/** "Discipline > Phase", for the status bar and messages. */
export function groupingLabel(g: Grouping): string {
  return g.types.map((t) => t.label).join(" > ");
}

/** The schedule as the grid and Gantt show it: its WBS tree, or the Group By bands. */
export function shownSchedule(s: Schedule, g: Grouping | null): Schedule {
  return g ? { ...s, roots: g.roots } : s;
}
