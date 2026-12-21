// state.js — items, locks and the puzzle chain of the conservatory.
// Chain: fern (brass key) -> glass cabinet (oil + crank + note)
//        -> winch (silver key) -> padlock;  clock+moons -> keypad code;
//        tapestry order + oil -> symbol dials.  All three open the door.

export const KEYPAD_CODE = "7429"; // the clock stopped at 7:42, under 9 moons
export const DIAL_SYMBOLS = [
  { id: "seed", icon: "🌰", name: "SEED" },
  { id: "sprout", icon: "🌱", name: "SPROUT" },
  { id: "bloom", icon: "🌸", name: "BLOOM" },
  { id: "moon", icon: "☾", name: "MOON" },
];
export const DIAL_ANSWER = ["seed", "sprout", "bloom"]; // the tapestry's order

export const ITEMS = {
  brassKey: { icon: "🔑", name: "Brass Key", about: "A brass key, warm from the fern's soil. It looks cabinet-sized." },
  oilCan: { icon: "🫗", name: "Oil Can", about: "Lamp oil in a tin can. Rusted mechanisms fear it." },
  moonCrank: { icon: "⚙️", name: "Moon Crank", about: "A crank with a crescent handle. Somewhere, a socket waits for it." },
  gardenerNote: { icon: "📜", name: "Gardener's Note", about: "“Moths wake when the clock stops — 7:42 — and count 9 moons home.”" },
  silverKey: { icon: "🗝️", name: "Silver Key", about: "A heavy silver key from the hanging basket. Padlock-sized." },
};

export function freshState() {
  return {
    startedAt: null,
    moves: 0,
    inventory: [],            // item ids, in found order
    selected: null,           // selected item id
    fernSearched: false,
    cabinetOpen: false,
    basketDown: false,
    dialsOiled: false,
    dials: ["sprout", "bloom", "seed"], // visibly out of growth order
    keypadEntry: "",
    locks: { padlock: false, keypad: false, dial: false },
    escaped: false,
    hintsUsed: 0,
  };
}

export const has = (state, item) => state.inventory.includes(item);
export const locksOpen = (state) =>
  Object.values(state.locks).filter(Boolean).length;
export const allLocksOpen = (state) => locksOpen(state) === 3;

// The next honest hint for wherever the player is stuck; hints are
// offered only on request, and each one names a single next step.
export function nextHint(state) {
  if (state.escaped) return "You are already out. The moths approve.";
  if (!state.fernSearched) return "Something glints in the fern's soil. Search the fern.";
  if (!state.cabinetOpen) return "The brass key is cabinet-sized. Try the glass cabinet.";
  if (!state.basketDown) return "Fit the Moon Crank into the winch socket and turn — the basket will come down.";
  if (!state.locks.padlock) return "The silver key from the basket fits Lock 1, the padlock.";
  if (!state.locks.keypad) return "Lock 2 wants four digits: the stopped clock, then the counted moons. Read the gardener's note.";
  if (!state.dialsOiled) return "Lock 3's dials are rusted stiff. Oil them first — the can is in your inventory.";
  if (!state.locks.dial) return "Set Lock 3 in the tapestry's order: SEED, then SPROUT, then BLOOM.";
  return "All three locks are open. Click the door and walk into the dawn.";
}
