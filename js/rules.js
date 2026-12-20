// The rules of a Power Player, with no page code, so they can be tested.
import { findPlayer } from "./data.js";

export const OVERS = 20;
export const BOOST_OVERS = 2;
export const MULTIPLIERS = [1.5, 2, 3, 4]; // for P1, P2, P3 and P4

export const emptySlots = () => MULTIPLIERS.map(() => null);
export const oversOf = (start) => Array.from({ length: BOOST_OVERS }, (_, i) => start + i);

const bowls = (role) => role !== "batter" && role !== "keeper";
export const modesFor = (role) => (bowls(role) ? ["bowl", "bat"] : ["bat"]);

// Overs already boosted by other Power Players with the same job. Batting and
// bowling happen in different innings, so they never clash.
export function takenOvers(slots, mode, exceptId) {
  const picks = slots.filter((s) => s && s.mode === mode && s.id !== exceptId);
  return new Set(picks.flatMap((s) => oversOf(s.start)));
}

export function canStart(taken, start) {
  return (
    Number.isInteger(start) &&
    start >= 1 &&
    start + BOOST_OVERS - 1 <= OVERS &&
    oversOf(start).every((o) => !taken.has(o))
  );
}

export function firstFreeStart(taken) {
  for (let o = 1; o <= OVERS; o++) if (canStart(taken, o)) return o;
  return null;
}

// Saves a pick: updates the player's slot, or fills the first empty one.
// Returns the same list when the pick is not allowed.
export function savePick(slots, pick) {
  const player = findPlayer(pick.id);
  if (!player || !modesFor(player.role).includes(pick.mode)) return slots;
  if (!canStart(takenOvers(slots, pick.mode, pick.id), pick.start)) return slots;
  const own = slots.findIndex((s) => s?.id === pick.id);
  const index = own >= 0 ? own : slots.indexOf(null);
  if (index < 0) return slots;
  return slots.with(index, { id: pick.id, mode: pick.mode, start: pick.start });
}

export const removePick = (slots, id) => slots.map((s) => (s?.id === id ? null : s));

// Rebuilds saved picks one by one, dropping anything broken or out of date.
export function restore(saved) {
  let slots = emptySlots();
  if (!Array.isArray(saved)) return slots;
  MULTIPLIERS.forEach((_, i) => {
    const pick = saved[i];
    if (!pick || slots.some((s) => s?.id === pick.id)) return;
    const checked = savePick(slots, pick).find((s) => s?.id === pick.id);
    if (checked) slots = slots.with(i, checked);
  });
  return slots;
}

// Over 3 to over 4 is written 3.1 to 4.6: first ball to last ball.
export const ballRange = (start) => `${start}.1 to ${start + BOOST_OVERS - 1}.6`;

const WICKET = 25;
export const exampleRows = (multiplier) =>
  [
    ["Player", 1],
    ["Captain (C)", 2],
    ["Vice-captain (VC)", 1.5],
  ].map(([role, factor]) => {
    const normal = WICKET * factor;
    return { role, factor, normal, boosted: normal * multiplier };
  });
