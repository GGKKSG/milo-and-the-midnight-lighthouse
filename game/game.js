"use strict";
/* Milo and the Midnight Lighthouse — an original point & click adventure.
   Pure DOM/SVG, no network, no dependencies. Plays offline from file://. */

const ITEMS = {
  key:    { icon: "🗝️", name: "Brass Key" },
  oilcan: { icon: "🛢️", name: "Oil Can" },
  starfish:{ icon: "⭐", name: "Starfish" },
  shell:  { icon: "🐚", name: "Shiny Shell" },
  cloth:  { icon: "🧽", name: "Polishing Cloth" },
  flint:  { icon: "🔥", name: "Flint Box" },
};

const state = {
  scene: "harbour",
  inventory: ["key", "oilcan"],
  selected: null,
  flags: {
    oilFull: false, starfishTaken: false, shellTraded: false,
    doorUnlocked: false, clothTaken: false, flintTaken: false,
    lensClean: false, lanternFilled: false, lit: false, catPetted: false,
  },
  queue: [],
  sound: true,
};

const $ = (s) => document.querySelector(s);
const miloEl = $("#milo");
const lineEl = $("#line");
const speakerEl = $("#speaker");
const invEl = $("#inventory");
const selectedLabel = $("#selectedLabel");
const objectiveEl = $("#objective");

/* ---------- sound (tiny WebAudio blips, no audio files) ---------- */
let audioCtx = null;
function blip(freq = 660, dur = 0.07) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = freq; o.type = "triangle";
    g.gain.setValueAtTime(0.08, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}

/* ---------- dialogue ---------- */
function say(lines) { state.queue = lines.slice(); showLine(); }
function showLine() {
  const cur = state.queue[0];
  if (!cur) { $("#nextHint").style.visibility = "hidden"; return; }
  speakerEl.textContent = cur[0];
  lineEl.textContent = cur[1];
  $("#nextHint").style.visibility = state.queue.length > 1 ? "visible" : "hidden";
}
$("#dialogue").addEventListener("click", () => {
  if (state.queue.length > 1) { state.queue.shift(); blip(520, .05); showLine(); }
  else if (state.flags.lit) { $("#ending").classList.remove("hidden"); }
});
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 2400);
}

/* ---------- inventory ---------- */
function itemName(id) {
  if (id === "oilcan" && state.flags.oilFull) return "Full Oil Can";
  return ITEMS[id].name;
}
function renderInventory() {
  invEl.innerHTML = "";
  state.inventory.forEach((id, i) => {
    const b = document.createElement("button");
    b.className = "item" + (state.selected === id ? " selected" : "");
    b.innerHTML = `<span class="icon">${ITEMS[id].icon}</span><span class="name">${itemName(id)}</span>`;
    b.title = `${itemName(id)} — press ${i + 1}`;
    b.addEventListener("click", () => {
      state.selected = state.selected === id ? null : id;
      blip(state.selected ? 760 : 440);
      renderInventory();
    });
    invEl.appendChild(b);
  });
  selectedLabel.textContent = state.selected
    ? `Using: ${ITEMS[state.selected].icon} ${itemName(state.selected)} — now click a hotspot`
    : "";
}
function give(id) {
  if (!state.inventory.includes(id)) { state.inventory.push(id); renderInventory(); }
}
function has(id) { return state.inventory.includes(id); }

/* ---------- scenes & walking ---------- */
const SCENE_HOME = { harbour: "30%", workshop: "56%", lantern: "28%" };
const SCENE_FLOOR = { harbour: "13%", workshop: "4%", lantern: "22.5%" };
function goScene(name) {
  document.querySelectorAll(".scene").forEach(s => s.classList.toggle("active", s.dataset.scene === name));
  state.scene = name;
  miloEl.style.left = SCENE_HOME[name];
  miloEl.style.bottom = SCENE_FLOOR[name];
  state.selected = null; renderInventory();
}
function walkTo(btn, action) {
  const x = parseFloat(btn.style.left) || 50;
  miloEl.style.left = Math.max(4, Math.min(88, x - 4)) + "%";
  blip(300, .05);
  setTimeout(action, 500);
}
function markUsed(id) {
  document.querySelectorAll(`[data-hotspot="${id}"]`).forEach(b => b.classList.add("used"));
}

/* ---------- objectives / hints ---------- */
function nextStep() {
  const f = state.flags;
  if (f.lit) return "You did it! The lighthouse is lit. 🌟";
  if (state.scene === "harbour") {
    if (!f.oilFull) return "Goal: fill the Oil Can at the Oil Barrel on the dock.";
    if (!f.doorUnlocked) return "Goal: select the Brass Key, then click the Lighthouse Door.";
    return "Goal: head inside the lighthouse.";
  }
  if (state.scene === "workshop") {
    if (!f.clothTaken) return "Goal: find a Polishing Cloth on the Workbench.";
    if (!f.flintTaken) return "Goal: find the Flint Box on the Supply Shelf.";
    return "Goal: climb the Winding Stairs to the lantern room.";
  }
  if (!f.lensClean) return "Goal: select the Polishing Cloth, then click the Great Lantern.";
  if (!f.lanternFilled) return "Goal: select the Full Oil Can, then click the Great Lantern.";
  return "Goal: select the Flint Box, then click the Great Lantern to light it!";
}
function refreshObjective() { objectiveEl.textContent = nextStep(); }
$("#hintBtn").addEventListener("click", () => { say([["Hint", nextStep()]]); blip(880); });

/* ---------- hotspot stories ---------- */
const ACTIONS = {
  /* ----- harbour ----- */
  barrel(btn) {
    if (state.flags.oilFull) { say([["Milo", "The oil can is already full to the brim. Careful, it sloshes!"]]); return; }
    state.flags.oilFull = true; markUsed("barrel"); renderInventory(); refreshObjective(); blip(980);
    toast("🛢️ Oil Can filled!");
    say([["Milo", "I filled the oil can at the barrel. One full can of lamp oil — that will keep the great lantern burning all night."]]);
  },
  boat(btn) {
    if (state.flags.starfishTaken) { say([["Milo", "My little rowboat. One day I'll row out and meet the ships I guide home."]]); return; }
    state.flags.starfishTaken = true; give("starfish"); markUsed("boat"); blip(980);
    toast("⭐ Found a Starfish!");
    say([["Milo", "A cheerful orange starfish is sunbathing in my rowboat!"], ["Milo", "I'll borrow it — someone around here looks hungry…"]]);
  },
  crab(btn) {
    const f = state.flags;
    if (f.shellTraded) { say([["Mr. Pinch", "Best trade I ever made. That starfish was delicious — er, delightful company."]]); return; }
    if (has("starfish")) {
      f.shellTraded = true;
      state.inventory = state.inventory.filter(i => i !== "starfish");
      give("shell"); markUsed("crab"); if (state.selected === "starfish") state.selected = null;
      renderInventory(); blip(980); toast("🐚 Traded for a Shiny Shell!");
      say([["Mr. Pinch", "A starfish! My favourite! Take this shiny shell I found — a fair trade, keeper."],
           ["Milo", "Thanks, Mr. Pinch! It gleams like a tiny moon."]]);
      return;
    }
    say([["Mr. Pinch", "Evening, keeper. I'd chat, but I'm famished. I dream of starfish…"],
         ["Milo", "A hungry crab and a dark lighthouse. Tonight is full of small emergencies."]]);
  },
  door(btn) {
    const f = state.flags;
    if (f.doorUnlocked) { goScene("workshop"); arriveWorkshop(); return; }
    if (state.selected === "key") {
      f.doorUnlocked = true; state.selected = null; markUsed("door"); renderInventory(); refreshObjective(); blip(1040);
      say([["Milo", "The brass key turns with a happy CLICK! The lighthouse door swings open."]]);
      setTimeout(() => { goScene("workshop"); arriveWorkshop(); }, 900);
      return;
    }
    say([["Milo", "Locked tight. I should select the Brass Key in my bag first, then click the door."]]);
  },
  /* ----- workshop ----- */
  workbench(btn) {
    if (state.flags.clothTaken) { say([["Milo", "Screwdrivers, spare wicks, a mug that says KEEPERS DO IT BRIGHTLY. Nothing else I need."]]); return; }
    state.flags.clothTaken = true; give("cloth"); markUsed("workbench"); renderInventory(); refreshObjective(); blip(980);
    toast("🧽 Took the Polishing Cloth!");
    say([["Milo", "On the workbench: a soft polishing cloth, smelling of lemon. Perfect for a sooty lantern lens."]]);
  },
  shelf(btn) {
    if (state.flags.flintTaken) { say([["Milo", "Jars of pickles, paint and… more pickles. The last keeper really loved pickles."]]); return; }
    state.flags.flintTaken = true; give("flint"); markUsed("shelf"); renderInventory(); refreshObjective(); blip(980);
    toast("🔥 Took the Flint Box!");
    say([["Milo", "Behind the pickle jars — the flint box! No lantern gets lit without a spark."]]);
  },
  cat(btn) {
    state.flags.catPetted = true; markUsed("cat"); blip(1180);
    say([["Miso", "Purr… purr… (Miso is sitting on the warmest spot in the lighthouse, as is her right.)"],
         ["Milo", "Miso supervises every lighting. She says the lens is filthy and the lamp is thirsty. Cats know."]]);
  },
  stairs(btn) {
    goScene("lantern"); blip(700);
    say([["Milo", "Up the winding stairs… one hundred steps, and the great lantern waits at the top."]]);
    refreshObjective();
  },
  /* ----- lantern room ----- */
  lantern(btn) {
    const f = state.flags;
    if (f.lit) { say([["Milo", "It burns bright and steady. The whole bay can see it now."]]); return; }
    if (state.selected === "cloth" && !f.lensClean) {
      f.lensClean = true; state.selected = null; renderInventory(); refreshObjective(); blip(1040);
      toast("✨ Lens polished!");
      say([["Milo", "I polish the great lens until it sparkles. That's better — light needs a clean window to the world."]]);
      return;
    }
    if (state.selected === "oilcan" && f.lensClean && !f.lanternFilled) {
      if (!f.oilFull) { say([["Milo", "The oil can is empty. I need to fill it at the barrel down by the dock."]]); return; }
      f.lanternFilled = true; state.selected = null; renderInventory(); refreshObjective(); blip(1040);
      toast("🛢️ Lantern filled with oil!");
      say([["Milo", "Golden oil pours into the lamp. Now it only needs a spark…"]]);
      return;
    }
    if (state.selected === "flint" && f.lensClean && f.lanternFilled) {
      lightTheLantern(); return;
    }
    if (!f.lensClean) say([["Milo", "The great lantern is dark and its lens is sooty. If I select the Polishing Cloth, I can clean it."]]);
    else if (!f.lanternFilled) say([["Milo", "The lens is clean, but the lamp is dry. I should select the Full Oil Can and click the lantern."]]);
    else say([["Milo", "Clean lens, full lamp — it just needs a spark. Select the Flint Box and click the lantern!"]]);
  },
  telescope(btn) {
    say([["Milo", "Through the telescope: three ships on the horizon, sailing straight for our bay."],
         ["Milo", "They're counting on this light. No pressure, Milo. No pressure at all."]]);
  },
  gull(btn) {
    if (has("shell") && !state.flags.lit) {
      say([["Captain", "Is that a shiny shell? Beautiful! I shall tell the ships a keeper with such taste cannot fail."]]);
    } else {
      say([["Captain", "Keeper! The ships are coming and your tower is dark. Hop to it — wings crossed for you!"]]);
    }
    blip(1250);
  },
  downstairs(btn) { goScene("workshop"); say([["Milo", "Back down to the workshop."]]); refreshObjective(); },
};

function arriveWorkshop() {
  refreshObjective();
  if (!state.flags._workshopGreeted) {
    state.flags._workshopGreeted = true;
    say([["Milo", "The workshop! Everything a keeper needs is in here somewhere — a cloth for the lens, and flint for a spark."],
         ["Miso", "Mrrp. (Translation: hurry up, human.)"]]);
  }
}
function lightTheLantern() {
  state.flags.lit = true; state.selected = null; renderInventory(); refreshObjective(); markUsed("lantern");
  $("#beams").classList.remove("hidden");
  const flame = document.getElementById("lanternFlame");
  if (flame) { flame.setAttribute("fill", "#ffdf6b"); flame.setAttribute("r", "38"); }
  blip(1320, .15); toast("🌟 THE LANTERN IS LIT!");
  say([["Milo", "Strike the flint… a spark… IT CATCHES!"],
       ["Milo", "The great light sweeps across the bay! The ships see it — they're turning safely for home."],
       ["Captain", "BRAVO, KEEPER! (Captain salutes with one wing.)"],
       ["Milo", "We did it. The Midnight Lighthouse shines again. Click once more, keeper — you've earned the ending."]]);
}

document.querySelectorAll(".hotspot").forEach(btn => {
  btn.addEventListener("click", () => walkTo(btn, () => {
    const fn = ACTIONS[btn.dataset.hotspot];
    if (fn) fn(btn);
    refreshObjective();
  }));
});

/* ---------- controls ---------- */
$("#soundBtn").addEventListener("click", (e) => {
  state.sound = !state.sound;
  e.currentTarget.textContent = state.sound ? "🔊" : "🔇";
  if (state.sound) blip(880);
});
$("#againBtn").addEventListener("click", () => location.reload());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { state.selected = null; renderInventory(); }
  if (e.key.toLowerCase() === "h") $("#hintBtn").click();
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= state.inventory.length) {
    state.selected = state.inventory[n - 1]; renderInventory();
  }
});

/* ---------- start / chapter presets (also used to take screenshots) ---------- */
function start() {
  const q = new URLSearchParams(location.search);
  const chapter = q.get("chapter");
  if (chapter === "2") {
    state.flags.oilFull = true; state.flags.doorUnlocked = true; state.flags._workshopGreeted = true;
    goScene("workshop");
    say([["Milo", "Inside the lighthouse workshop at last. Now — a polishing cloth for the lens, and flint for a spark. Miso is supervising."]]);
  } else if (chapter === "3") {
    Object.assign(state.flags, { oilFull: true, doorUnlocked: true, clothTaken: true, flintTaken: true, _workshopGreeted: true });
    state.inventory = ["key", "oilcan", "cloth", "flint"];
    goScene("lantern");
    if (q.get("lit") === "1") {
      Object.assign(state.flags, { lensClean: true, lanternFilled: true });
      renderInventory();
      lightTheLantern();
      state.queue = [["Milo", "The great light sweeps across the bay! The ships see it — they're turning safely for home. We did it!"]];
      showLine();
      $("#ending").classList.add("hidden");
    } else {
      say([["Milo", "The lantern room! The great lens is sooty and the lamp is dry — clean it, fill it, then strike the flint."]]);
    }
  } else {
    goScene("harbour");
    say([["Milo", "Oh no — the lighthouse has gone dark, and the night ships are coming!"],
         ["Milo", "I'm Milo, the keeper. Help me light it again: click the glowing hotspots, and use items from my bag. First, let's fill the oil can at the barrel."]]);
  }
  renderInventory(); refreshObjective(); showLine();
}
start();
