// main.js — wiring: room hotspots, rail panels (keypad / dials / clues),
// inventory, timer, hints and the win. Puzzle facts live in state.js,
// the room's drawing in room-art.js, sounds in audio.js.

import { roomSvg } from "./room-art.js";
import {
  KEYPAD_CODE, DIAL_SYMBOLS, DIAL_ANSWER, ITEMS,
  freshState, has, locksOpen, allLocksOpen, nextHint,
} from "./state.js";
import { sound } from "./audio.js";

const $ = (id) => document.getElementById(id);
let state = freshState();
let timerId = null;

$("room").innerHTML = roomSvg();

function say(title, text) {
  $("message-title").textContent = title;
  $("message").textContent = text;
  $("status").textContent = `${title}. ${text}`;
}

function bump() {
  if (!state.startedAt) {
    state.startedAt = Date.now();
    timerId = setInterval(tickTimer, 500);
  }
  state.moves += 1;
  $("moves").textContent = String(state.moves);
}

function tickTimer() {
  if (!state.startedAt || state.escaped) return;
  const s = Math.floor((Date.now() - state.startedAt) / 1000);
  $("timer").textContent =
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function give(item) {
  if (!has(state, item)) state.inventory.push(item);
  renderInventory();
}

function renderInventory() {
  const bar = $("inventory");
  bar.innerHTML = "";
  for (let i = 0; i < 6; i++) {
    const id = state.inventory[i];
    const slot = document.createElement("div");
    slot.className = "slot" + (id ? " filled" : "") + (state.selected === id && id ? " selected" : "");
    slot.setAttribute("role", "listitem");
    if (id) {
      slot.innerHTML = `<span class="slot-key">${i + 1}</span>` +
        `<span class="item-icon">${ITEMS[id].icon}</span>` +
        `<span class="item-name">${ITEMS[id].name}</span>`;
      slot.title = ITEMS[id].about;
      slot.addEventListener("click", () => selectItem(id));
    } else {
      slot.innerHTML = `<span class="slot-key">${i + 1}</span><span>· empty ·</span>`;
    }
    bar.appendChild(slot);
  }
  $("selected-line").textContent = state.selected
    ? `${ITEMS[state.selected].icon} ${ITEMS[state.selected].name} — ${ITEMS[state.selected].about}`
    : "Nothing selected — click an item, then use it on the room.";
}

function selectItem(id) {
  state.selected = state.selected === id ? null : id;
  sound.click();
  renderInventory();
  if (id === "gardenerNote" && state.selected) showPanel("clue");
}

function renderLocks() {
  for (const name of ["padlock", "keypad", "dial"]) {
    const open = state.locks[name];
    $(`lock-${name}`).classList.toggle("open", open);
    $(`lock-${name}`).querySelector("em").textContent = open ? "OPEN ✓" :
      { padlock: "needs a silver key", keypad: "needs a 4-digit code",
        dial: state.dialsOiled ? "oiled — set the order" : "rusty — and out of order" }[name];
    const plate = $(`plate-${name}`);
    if (plate) plate.classList.toggle("open", open);
  }
  $("chain-top").classList.toggle("gone", state.locks.padlock);
  $("chain-mid").classList.toggle("gone", state.locks.keypad);
  $("chain-low").classList.toggle("gone", state.locks.dial);
  const n = locksOpen(state);
  $("progress-fill").style.width = `${(n / 3) * 100}%`;
  $("progress-text").textContent = allLocksOpen(state)
    ? "All 3 locks open — click the door, or press Enter!" : `${n} of 3 locks open`;
}

function renderDials() {
  const row = $("dial-row");
  row.innerHTML = "";
  state.dials.forEach((id, i) => {
    const sym = DIAL_SYMBOLS.find((s) => s.id === id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dial";
    btn.id = `dial-btn-${i}`;
    btn.innerHTML = `<span class="dial-arrow">▲ click to turn</span>` +
      `<span class="dial-icon">${sym.icon}</span><span class="dial-name">${sym.name}</span>`;
    btn.addEventListener("click", () => turnDial(i));
    row.appendChild(btn);
    const mini = $(`dial-mini-${i}`);
    if (mini) mini.textContent = sym.icon;
  });
  $("dial-note").textContent = state.locks.dial
    ? "The dials sit in growth order. Lock 3 is open."
    : state.dialsOiled
      ? "Oiled and turning freely. What order does the tapestry grow in?"
      : "The dials are rusted stiff. They will not turn dry.";
}

function renderKeypad() {
  const entry = state.keypadEntry;
  $("keypad-display").textContent = (entry + "____").slice(0, 4).split("").join("");
  $("keypad-mini").textContent = state.locks.keypad ? "OPEN" :
    (entry + "____").slice(0, 4);
}

function showPanel(name) {
  for (const p of ["default", "keypad", "dial", "clue"]) {
    $(`panel-${p}`).hidden = p !== name;
  }
}

function unlock(name, title, text) {
  state.locks[name] = true;
  sound.unlock();
  renderLocks();
  say(title, allLocksOpen(state)
    ? `${text} That was the last lock — the door is free. Click it and walk into the dawn!`
    : text);
}

// ---- room actions -------------------------------------------------------

const actions = {
  fern() {
    if (!state.fernSearched) {
      state.fernSearched = true;
      $("fern-key").style.display = "none";
      give("brassKey");
      sound.pickup();
      say("A brass key in the soil!",
        "Buried under the fern: a brass key 🔑, still warm. Something in this room is cabinet-sized…");
    } else {
      say("The fern", "Just soil and green shadows now. The moths like it here.");
    }
  },
  cabinet() {
    if (state.cabinetOpen) {
      say("The glass cabinet", "Empty shelves, a smell of lamp oil and old paper. You took everything useful.");
    } else if (has(state, "brassKey")) {
      state.cabinetOpen = true;
      $("cabinet-door").classList.add("open");
      $("cabinet-lock").style.display = "none";
      $("cabinet-items").style.opacity = "0.25";
      give("oilCan"); give("moonCrank"); give("gardenerNote");
      $("note-line").textContent = "The gardener's note: “Moths wake when the clock stops — 7:42 — and count 9 moons home.”";
      sound.creak(); setTimeout(() => sound.pickup(), 250);
      say("The cabinet opens!",
        "Inside: an oil can 🫗, a Moon Crank ⚙️, and a gardener's note 📜. " +
        "The note reads: “Moths wake when the clock stops — 7:42 — and count 9 moons home.”");
    } else {
      sound.error();
      say("Locked glass cabinet",
        "Through the glass: an oil can, a crank, a note. The little padlock wants a brass key.");
    }
  },
  winch() {
    if (state.basketDown) {
      say("The winch", "The basket rests at waist height, empty. The crank turns nothing more tonight.");
    } else if (has(state, "moonCrank")) {
      state.basketDown = true;
      $("basket").setAttribute("transform", "translate(0 118)");
      $("basket-key").style.display = "none";
      give("silverKey");
      sound.creak(); setTimeout(() => sound.clink(), 700);
      say("The basket comes down!",
        "The Moon Crank fits the winch socket. Down glides the hanging basket — " +
        "and in the leaves, a heavy silver key 🗝️. That is padlock-sized.");
    } else {
      sound.error();
      say("A basket out of reach",
        "A hanging basket sways above the winch, something silver glinting in its leaves. " +
        "The winch socket is empty — it wants a crank.");
    }
  },
  clock() {
    showPanel("clue");
    say("The stopped clock",
      "The hands froze at 7:42 — the minute the gardener locked up, perhaps. " +
      "A clue in plain sight, if anything here counts digits.");
  },
  moonchart() {
    showPanel("clue");
    say("The moon chart",
      "Nine moons, waxing and waning across the gardener's chart. 9 — a digit, hiding in plain sight.");
  },
  tapestry() {
    showPanel("clue");
    say("The growth tapestry",
      "SEED 🌰, then SPROUT 🌱, then BLOOM 🌸. The room insists things happen in their order.");
  },
  desk() {
    say("The desk",
      "Seed packets (sprout, bloom), old botanical books, a green-shaded lamp. " +
      "No key — but the packets echo the tapestry: first the seed, then the sprout, then the bloom.");
  },
  padlock() {
    if (state.locks.padlock) return say("Lock 1 · Padlock", "Open. The silver key did its work.");
    if (has(state, "silverKey")) {
      unlock("padlock", "Lock 1 opens! 🔓",
        "The silver key turns with a deep, satisfying clunk. One chain falls.");
    } else {
      sound.error();
      say("Lock 1 · Silver padlock",
        "A heavy silver padlock. It wants a heavy silver key — perhaps the one glinting in the hanging basket.");
    }
  },
  keypad() {
    showPanel("keypad");
    say("Lock 2 · Keypad",
      state.locks.keypad ? "The keypad glows green: OPEN."
        : "Four digits. The room remembers them: a stopped clock, and moons counted home.");
  },
  dial() {
    showPanel("dial");
    say("Lock 3 · Symbol dials",
      state.locks.dial ? "Seed, sprout, bloom — growth order. Lock 3 is open."
        : "Three brass dials, rusted and out of order. Oil first, then the tapestry's order.");
  },
  door() {
    if (allLocksOpen(state)) return escape();
    sound.error();
    const n = locksOpen(state);
    say("The door holds",
      `${n} of 3 locks open. ${["Padlock, keypad and dials all hold fast.",
        "Two locks still hold.", "One lock still holds."][n]} The dawn can wait a little.`);
  },
};

function escape() {
  state.escaped = true;
  tickTimer();
  sound.win();
  const secs = state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : 0;
  $("win-stats").textContent =
    `Escaped in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} · ${state.moves} moves · ${state.hintsUsed} hints`;
  $("win-banner").hidden = false;
  say("You escaped! 🌅", "All three locks open, the door swings wide, and the moths pour out into the blue hour with you.");
}

// ---- keypad + dials -----------------------------------------------------

function pressKey(d) {
  if (state.locks.keypad || state.keypadEntry.length >= 4) return;
  state.keypadEntry += d;
  sound.keyBeep();
  $("keypad-display").classList.remove("bad");
  renderKeypad();
  if (state.keypadEntry.length === 4) setTimeout(submitCode, 260);
}

function submitCode() {
  if (state.keypadEntry === KEYPAD_CODE) {
    unlock("keypad", "Lock 2 opens! 🔓",
      "7-4-2-9: the stopped clock and the nine moons. The keypad chirps green and a chain falls.");
    renderKeypad();
  } else {
    sound.error();
    $("keypad-display").classList.add("bad");
    say("Wrong code", "The keypad buzzes red. The room's digits are in plain sight — clock first, moons after.");
    state.keypadEntry = "";
    setTimeout(renderKeypad, 650);
  }
}

function turnDial(i) {
  if (state.locks.dial) return;
  if (!state.dialsOiled) {
    sound.error();
    say("Rusted stiff", "The dial will not turn dry. It needs oil — a can of it, say, from a glass cabinet.");
    return;
  }
  const idx = DIAL_SYMBOLS.findIndex((s) => s.id === state.dials[i]);
  state.dials[i] = DIAL_SYMBOLS[(idx + 1) % DIAL_SYMBOLS.length].id;
  sound.dialTurn();
  renderDials();
}

function tryDials() {
  if (state.locks.dial) return say("Lock 3 · Dials", "Already open, in growth order.");
  if (!state.dialsOiled) return turnDial(0);
  if (state.dials.join() === DIAL_ANSWER.join()) {
    unlock("dial", "Lock 3 opens! 🔓",
      "SEED 🌰 → SPROUT 🌱 → BLOOM 🌸. The dials settle with a brass sigh and the last chain falls.");
    renderDials();
  } else {
    sound.error();
    say("The dials resist", "Not growth order. The tapestry shows how a plant grows — seed first, bloom last.");
  }
}

// ---- wiring --------------------------------------------------------------

document.querySelectorAll(".hotspot").forEach((el) => {
  el.addEventListener("click", () => {
    if (state.escaped) return;
    bump();
    sound.click();
    actions[el.dataset.action]?.();
  });
  el.addEventListener("mousemove", (ev) => {
    const tip = $("tooltip");
    const wrap = $("room-wrap").getBoundingClientRect();
    tip.hidden = false;
    tip.textContent = el.dataset.tip;
    tip.style.left = `${ev.clientX - wrap.left + 14}px`;
    tip.style.top = `${ev.clientY - wrap.top + 16}px`;
  });
  el.addEventListener("mouseleave", () => { $("tooltip").hidden = true; });
});

const grid = $("keypad-grid");
for (const d of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "C"]) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = d;
  btn.id = `key-${d}`;
  btn.addEventListener("click", () => {
    bump();
    if (d === "C") { state.keypadEntry = ""; renderKeypad(); }
    else if (d === "⌫") { state.keypadEntry = state.keypadEntry.slice(0, -1); renderKeypad(); }
    else pressKey(d);
  });
  grid.appendChild(btn);
}
$("keypad-clear").addEventListener("click", () => { state.keypadEntry = ""; renderKeypad(); });
$("keypad-enter").addEventListener("click", () => { bump(); submitCode(); });
$("dial-check").addEventListener("click", () => { bump(); tryDials(); });
$("dial-oil").addEventListener("click", () => {
  bump();
  if (state.dialsOiled) return say("Already oiled", "The dials turn freely now. Set them in growth order.");
  if (!has(state, "oilCan")) {
    sound.error();
    return say("No oil yet", "You have nothing to oil them with. A glass cabinet might hold a can…");
  }
  state.dialsOiled = true;
  sound.clink();
  renderLocks(); renderDials();
  say("Oiled! 🫗", "Lamp oil in the brass works. The dials turn freely — now, what order does the tapestry grow in?");
});
document.querySelectorAll("[data-open-panel]").forEach((btn) =>
  btn.addEventListener("click", () => { bump(); sound.click(); showPanel(btn.dataset.openPanel); }));

$("hint-btn").addEventListener("click", () => {
  state.hintsUsed += 1;
  sound.click();
  say("A moth whispers…", nextHint(state));
});
$("sound-btn").addEventListener("click", () => {
  $("sound-btn").textContent = sound.toggle() ? "♪ Muted" : "♪ Sound";
});
function restart() {
  clearInterval(timerId);
  state = freshState();
  $("room").innerHTML = roomSvg();
  $("win-banner").hidden = true;
  $("timer").textContent = "00:00";
  $("moves").textContent = "0";
  $("note-line").textContent = "A gardener's note would say how these fit together.";
  location.reload();
}
$("restart-btn").addEventListener("click", restart);
$("again-btn").addEventListener("click", restart);

document.addEventListener("keydown", (ev) => {
  if (ev.key === "h" || ev.key === "H") { $("hint-btn").click(); return; }
  if (ev.key === "Enter" && allLocksOpen(state) && !state.escaped) {
    bump();
    escape();
    return;
  }
  if (ev.key === "Escape") { showPanel("default"); return; }
  if (!$("panel-keypad").hidden && /^[0-9]$/.test(ev.key)) { bump(); pressKey(ev.key); return; }
  if (!$("panel-keypad").hidden && ev.key === "Enter") { bump(); submitCode(); return; }
  if (/^[1-6]$/.test(ev.key)) {
    const id = state.inventory[Number(ev.key) - 1];
    if (id) selectItem(id);
  }
});

renderInventory();
renderLocks();
renderDials();
renderKeypad();
window.__mothlight = { get state() { return state; }, actions };
