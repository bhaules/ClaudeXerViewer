// View > Group By dialog, laid out like the Columns dialog: activity codes on the left,
// the grouping order on the right, indented level by level so it reads like the bands
// it makes (first code outermost, activities innermost).
import { el, esc } from "./dom";

export interface GroupDialogOptions {
  /** Activity code type names in the schedule. */
  available: string[];
  /** The current grouping, outermost first ([] for WBS). */
  selected: string[];
  onApply(labels: string[]): void;
}

export function openGroupDialog(opts: GroupDialogOptions): void {
  let chosen = opts.selected.filter((l) => opts.available.includes(l));
  let sel: { list: "a" | "c"; label: string } | null = null;

  const availList = el("div", "cl-list");
  const chosenList = el("div", "cl-list gb-order");
  const btn = (label: string, title: string, onClick: () => void) => {
    const b = el("button", "btn cl-btn", [label]);
    b.title = title;
    b.addEventListener("click", onClick);
    return b;
  };
  const addBtn = btn("▶", "Add as the next (inner) level", () => add());
  const removeBtn = btn("◀", "Remove from the grouping", () => remove());
  const upBtn = btn("▲", "Move out a level", () => move(-1));
  const downBtn = btn("▼", "Move in a level", () => move(1));
  const ok = el("button", "btn primary", ["OK"]);
  const cancel = el("button", "btn", ["Cancel"]);
  const wbs = el("button", "btn", ["Group by WBS"]);
  wbs.title = "Clear the codes and show the WBS";
  const x = el("button", "xbtn", ["×"]);

  const box = el("div", "modal cl-modal gb-modal", [
    el("div", "fhead", [el("span", "", ["Group By"]), x]),
    el("div", "cl-body", [
      el("div", "cl-col", [el("div", "cl-label", ["Activity Codes"]), availList]),
      el("div", "cl-mid", [addBtn, removeBtn]),
      el("div", "cl-col", [el("div", "cl-label", ["Group by, outermost first"]), chosenList]),
      el("div", "cl-mid", [upBtn, downBtn]),
    ]),
    el("div", "mfoot cl-foot", [wbs, el("span", "cl-gap"), ok, cancel]),
  ]);
  const back = el("div", "modal-back", [box]);
  const close = () => back.remove();
  const apply = () => {
    close();
    opts.onApply(chosen);
  };

  function add(): void {
    if (sel?.list !== "a") return;
    chosen = [...chosen, sel.label];
    sel = { list: "c", label: sel.label };
    render();
  }
  function remove(): void {
    if (sel?.list !== "c") return;
    chosen = chosen.filter((l) => l !== sel!.label);
    sel = { list: "a", label: sel.label };
    render();
  }
  function move(dir: -1 | 1): void {
    if (sel?.list !== "c") return;
    const i = chosen.indexOf(sel.label);
    const j = i + dir;
    if (j < 0 || j >= chosen.length) return;
    [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
    render();
  }

  function item(list: "a" | "c", label: string): string {
    const on = sel?.list === list && sel.label === label ? " sel" : "";
    return `<div class="cl-item${on}" data-k="${esc(label)}">${esc(label)}</div>`;
  }

  function render(): void {
    const left = opts.available.filter((l) => !chosen.includes(l));
    availList.innerHTML = left.map((l) => item("a", l)).join("") || `<div class="cl-empty">All codes are in use</div>`;
    // Each level sits one step further in, ending with the activities, like the bands.
    // Many levels get smaller steps so the names still fit.
    const step = Math.max(6, Math.min(18, Math.floor(160 / Math.max(1, chosen.length))));
    const pad = (n: number) => ` style="padding-left:${8 + n * step}px"`;
    chosenList.innerHTML = chosen.length
      ? chosen
          .map((l, i) => {
            const on = sel?.list === "c" && sel.label === l ? " sel" : "";
            return `<div class="cl-item gb-level${on}" data-k="${esc(l)}" title="${i + 1}. ${esc(l)}"${pad(i)}><span class="gb-num">${i + 1}</span><span class="gb-name">${esc(l)}</span></div>`;
          })
          .join("") + `<div class="gb-acts"${pad(chosen.length)}>Activities</div>`
      : `<div class="gb-acts"${pad(0)}>WBS (no codes chosen)</div><div class="gb-acts"${pad(1)}>Activities</div>`;
    updateButtons();
  }

  /** Class toggles only: rebuilding the list on mousedown would replace the item under the mouse and break double-click. */
  function refreshSelection(): void {
    for (const [list, box] of [["a", availList], ["c", chosenList]] as const) {
      for (const n of box.querySelectorAll<HTMLElement>(".cl-item")) n.classList.toggle("sel", sel?.list === list && sel.label === n.dataset.k);
    }
    updateButtons();
  }

  function updateButtons(): void {
    addBtn.disabled = sel?.list !== "a";
    removeBtn.disabled = sel?.list !== "c";
    upBtn.disabled = sel?.list !== "c" || chosen[0] === sel.label;
    downBtn.disabled = sel?.list !== "c" || chosen[chosen.length - 1] === sel.label;
  }

  const pick = (list: "a" | "c") => (e: MouseEvent) => {
    const it = (e.target as HTMLElement).closest<HTMLElement>(".cl-item");
    if (!it) return;
    e.preventDefault();
    sel = { list, label: it.dataset.k! };
    refreshSelection();
  };
  availList.addEventListener("mousedown", pick("a"));
  chosenList.addEventListener("mousedown", pick("c"));
  availList.addEventListener("dblclick", (e) => (e.target as HTMLElement).closest(".cl-item") && add());
  chosenList.addEventListener("dblclick", (e) => (e.target as HTMLElement).closest(".cl-item") && remove());
  back.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "Enter") apply();
    else if (e.key === "Delete") remove();
  });
  back.addEventListener("mousedown", (e) => e.target === back && close());
  x.addEventListener("click", close);
  cancel.addEventListener("click", close);
  ok.addEventListener("click", apply);
  wbs.addEventListener("click", () => {
    chosen = [];
    sel = null;
    render();
  });

  render();
  document.body.append(back);
  ok.focus();
}
