import { findPlayer, players, roles } from "./data.js";
import {
  MULTIPLIERS,
  OVERS,
  ballRange,
  canStart,
  emptySlots,
  exampleRows,
  firstFreeStart,
  modesFor,
  oversOf,
  removePick,
  restore,
  savePick,
  takenOvers,
} from "./rules.js";

const STORE = "power-player";
const $ = (selector) => document.querySelector(selector);

const state = { slots: load(), role: "all", sort: "selectedBy", draft: null };

function load() {
  try {
    return restore(JSON.parse(localStorage.getItem(STORE)));
  } catch {
    return emptySlots();
  }
}

function setSlots(slots, message) {
  state.slots = slots;
  try {
    localStorage.setItem(STORE, JSON.stringify(slots));
  } catch {
    // Private windows can block storage. The page still works without it.
  }
  render();
  $("#status").textContent = message;
}

const times = (n) => `${n}X`;
const photo = (p) => `assets/${p.photo ?? "placeholder.webp"}`;
const job = (mode) => (mode === "bat" ? "Batting" : "Bowling");

/* ---------- Slots P1 to P4 ---------- */

function cardHtml(pick, i) {
  if (!pick) return `<span class="card card-empty">P${i + 1}</span>`;
  const p = findPlayer(pick.id);
  return `
    <span class="card">
      <span class="card-slot">P${i + 1}</span>
      <img src="${photo(p)}" alt="" width="120" height="120">
      <span class="card-name">${p.name}</span>
    </span>`;
}

function slotHtml(pick, i) {
  const p = pick && findPlayer(pick.id);
  return `
    <li class="slot">
      ${
        p
          ? `<button type="button" class="slot-edit" data-edit="${p.id}" aria-label="Change ${p.name}, P${i + 1}">${cardHtml(pick, i)}</button>`
          : cardHtml(null, i)
      }
      <span class="times ${p ? "on" : ""}">${times(MULTIPLIERS[i])}</span>
      <span class="slot-overs">${p ? `${job(pick.mode)}<br>over ${oversOf(pick.start).join("–")}` : "Empty"}</span>
      ${p ? `<button type="button" class="slot-remove" data-remove="${p.id}" aria-label="Remove ${p.name}">Remove</button>` : ""}
    </li>`;
}

function renderSlots() {
  const count = state.slots.filter(Boolean).length;
  $("#slots").innerHTML = state.slots.map(slotHtml).join("");
  $("#count").textContent = `${count} of ${MULTIPLIERS.length} picked`;
  $("#preview").disabled = count === 0;
  $("#clear").disabled = count === 0;
}

/* ---------- Player list ---------- */

function playerHtml(p) {
  const slot = state.slots.findIndex((s) => s?.id === p.id);
  const picked = slot >= 0;
  const full = !picked && !state.slots.includes(null);
  return `
    <li class="player ${picked ? "picked" : ""}">
      <span class="player-photo">
        <img src="${photo(p)}" alt="" width="56" height="56" loading="lazy">
        <span class="country">${p.country}</span>
      </span>
      <span class="player-text">
        <strong>${p.name}</strong>
        <span><img src="assets/${roles[p.role].icon}" alt="" width="18" height="18">${roles[p.role].label}</span>
        <span>Picked by ${p.selectedBy}%</span>
      </span>
      <span class="stat"><b>${p.points}</b> points</span>
      <span class="stat"><b>${p.credits.toFixed(1)}</b> credits</span>
      <button type="button" class="player-action" data-edit="${p.id}" ${full ? "disabled" : ""}
        aria-label="${picked ? `Change ${p.name}` : `Add ${p.name}`}">${picked ? `P${slot + 1}: change` : "Add"}</button>
    </li>`;
}

function renderPlayers() {
  const list = players
    .filter((p) => state.role === "all" || p.role === state.role)
    .sort((a, b) => b[state.sort] - a[state.sort]);
  $("#players").innerHTML = list.map(playerHtml).join("");
  $("#full").hidden = state.slots.includes(null);
  for (const b of document.querySelectorAll("[data-role]"))
    b.setAttribute("aria-pressed", b.dataset.role === state.role);
}

function render() {
  // Redrawing replaces the buttons, so put focus back on the same one.
  const focused = document.activeElement?.closest?.("[data-edit], [data-remove]");
  const box = focused?.closest("#slots") ? "#slots" : "#players";
  const id = focused?.dataset.edit ?? focused?.dataset.remove;
  renderSlots();
  renderPlayers();
  if (!id) return;
  const target = $(`${box} [data-edit="${id}"]`) ?? $(`#players [data-edit="${id}"]`) ?? $("#builder-title");
  target.focus({ preventScroll: true });
}

/* ---------- Choosing overs ---------- */

// `box` is the list the button was in, so focus can go back there.
function openPick(id, box) {
  const own = state.slots.findIndex((s) => s?.id === id);
  const index = own >= 0 ? own : state.slots.indexOf(null);
  if (index < 0) return;
  const p = findPlayer(id);
  const mode = modesFor(p.role)[0];
  state.draft = state.slots[index]
    ? { ...state.slots[index], box }
    : { id, mode, start: firstFreeStart(takenOvers(state.slots, mode, id)), box };

  $("#pick-photo").src = photo(p);
  $("#pick-name").textContent = p.name;
  $("#pick-info").textContent = `P${index + 1}, points multiplied by ${MULTIPLIERS[index]}`;
  $("#pick-remove").hidden = own < 0;
  for (const input of document.querySelectorAll("[name=mode]"))
    input.disabled = !modesFor(p.role).includes(input.value);
  renderDraft();
  $("#pick").showModal();
}

function renderDraft() {
  const { id, mode, start } = state.draft;
  const taken = takenOvers(state.slots, mode, id);
  const on = oversOf(start);
  $(`[name=mode][value=${mode}]`).checked = true;
  for (const input of document.querySelectorAll("[name=over]")) {
    const over = Number(input.value);
    input.disabled = !canStart(taken, over);
    input.checked = over === start;
    input.parentElement.className = `over ${on.includes(over) ? "on" : ""} ${taken.has(over) ? "taken" : ""}`;
  }
  $("#pick-range").textContent = `${job(mode)} points are multiplied from over ${ballRange(start)}.`;
}

function setUpPick() {
  $("#overs").innerHTML = Array.from({ length: OVERS }, (_, i) => i + 1)
    .map((o) => `<label class="over"><input type="radio" name="over" value="${o}">${o}</label>`)
    .join("");

  $("#pick").addEventListener("change", ({ target }) => {
    const { draft } = state;
    if (target.name === "over") draft.start = Number(target.value);
    if (target.name === "mode") {
      draft.mode = target.value;
      const taken = takenOvers(state.slots, draft.mode, draft.id);
      if (!canStart(taken, draft.start)) draft.start = firstFreeStart(taken);
    }
    renderDraft();
  });

  // Saving redraws the lists, so the browser can't return focus by itself.
  $("#pick").addEventListener("close", () => {
    const { id, box } = state.draft;
    ($(`${box} [data-edit="${id}"]`) ?? $(`#players [data-edit="${id}"]`))?.focus({ preventScroll: true });
  });

  $("#pick form").addEventListener("submit", ({ submitter }) => {
    const { id, mode, start } = state.draft;
    const { name } = findPlayer(id);
    if (submitter?.value === "save")
      setSlots(
        savePick(state.slots, { id, mode, start }),
        `${name} saved for over ${oversOf(start).join(" and ")}.`,
      );
    if (submitter?.value === "remove") setSlots(removePick(state.slots, id), `${name} removed.`);
  });
}

/* ---------- Preview ---------- */

function inningsHtml(mode) {
  const cells = Array.from({ length: OVERS }, (_, i) => {
    const over = i + 1;
    const slot = state.slots.findIndex((s) => s?.mode === mode && oversOf(s.start).includes(over));
    return `<span class="over ${slot >= 0 ? "on" : ""}">${slot >= 0 ? times(MULTIPLIERS[slot]) : over}</span>`;
  });
  const picks = state.slots.flatMap((s, i) =>
    s?.mode === mode
      ? [`<li><b>${findPlayer(s.id).name}</b> ${times(MULTIPLIERS[i])}, over ${ballRange(s.start)}</li>`]
      : [],
  );
  return `
    <h3>${job(mode)}</h3>
    <div class="overs" aria-hidden="true">${cells.join("")}</div>
    <ul class="preview-list">${picks.join("") || "<li>Nobody picked</li>"}</ul>`;
}

/* ---------- Example ---------- */

function renderExample(multiplier) {
  $("#example-rows").innerHTML = exampleRows(multiplier)
    .map(
      (r) => `
      <tr>
        <th scope="row">${r.role}</th>
        <td>${r.normal}${r.factor > 1 ? ` <small>25 × ${r.factor}</small>` : ""}</td>
        <td><b>${r.boosted}</b> <small>${r.normal} × ${multiplier}</small></td>
      </tr>`,
    )
    .join("");
}

/* ---------- Start ---------- */

document.addEventListener("click", ({ target }) => {
  const edit = target.closest("[data-edit]");
  const remove = target.closest("[data-remove]");
  const role = target.closest("[data-role]");
  if (edit) openPick(edit.dataset.edit, edit.closest("#slots") ? "#slots" : "#players");
  if (remove)
    setSlots(
      removePick(state.slots, remove.dataset.remove),
      `${findPlayer(remove.dataset.remove).name} removed.`,
    );
  if (role) {
    state.role = role.dataset.role;
    renderPlayers();
  }
  // A click on the dialog itself, not its contents, is a click outside the box.
  if (target instanceof HTMLDialogElement) target.close();
});

$("#sort").addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderPlayers();
});
$("#clear").addEventListener("click", () => {
  setSlots(emptySlots(), "All Power Players removed.");
  $("#builder-title").focus({ preventScroll: true });
});
$("#preview").addEventListener("click", () => {
  $("#preview-body").innerHTML = ["bat", "bowl"].map(inningsHtml).join("");
  $("#preview-dialog").showModal();
});
$("#example-times").addEventListener("change", (e) => renderExample(Number(e.target.value)));

setUpPick();
render();
renderExample(2);
