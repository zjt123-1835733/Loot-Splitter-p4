"use strict";

// One key holds the entire local state so saving and restoring always agree.
const STORAGE_KEY = "lootSplitterState";

// Your unique id. The route parameter and the JSON payload must use this exact
// value, so it is declared once and reused for both. Replace with your own id in
// firstnameLastinitial format and confirm the format with your instructor.
const STUDENT_ID = "juntaoZhong";

const SERVER_BASE = "http://goldtop.hopto.org";
const SAVE_URL = SERVER_BASE + "/save/" + STUDENT_ID;
const LOAD_URL = SERVER_BASE + "/load/" + STUDENT_ID;

// Application state with default values, declared before restoration runs.
let loot = [];
let partySize = 1;

const partySizeInput = document.getElementById("partySize");
const lootName = document.getElementById("lootName");
const lootValue = document.getElementById("lootValue");
const lootQuantity = document.getElementById("lootQuantity");
const addLootBtn = document.getElementById("addLootBtn");
const splitLootBtn = document.getElementById("splitLootBtn");
const resetBtn = document.getElementById("resetBtn");
const syncBtn = document.getElementById("syncBtn");
const loadBtn = document.getElementById("loadBtn");
const lootRows = document.getElementById("lootRows");
const lootTable = document.getElementById("lootTable");
const totalRow = document.getElementById("totalRow");
const totalLoot = document.getElementById("totalLoot");
const splitResults = document.getElementById("splitResults");
const splitTotalLoot = document.getElementById("splitTotalLoot");
const lootPerMember = document.getElementById("lootPerMember");
const noLootMessage = document.getElementById("noLootMessage");
const lootMessage = document.getElementById("lootMessage");
const partyMessage = document.getElementById("partyMessage");
const serverMessage = document.getElementById("serverMessage");

// Same rules used for live input, restored data, and server data, so no path can
// reintroduce something validation would reject.
function isValidLootItem(item) {
  return Boolean(item)
    && typeof item.name === "string"
    && item.name.trim() !== ""
    && typeof item.value === "number"
    && !Number.isNaN(item.value)
    && item.value >= 0
    && typeof item.quantity === "number"
    && item.quantity >= 1;
}

// Local persistence only: writes the whole state under one key. No rendering.
function saveState() {
  const state = { loot: loot, partySize: partySize };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Local restoration only: rebuilds the state variables from storage. No rendering.
function restoreState() {
  loot = [];
  partySize = 1;

  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return;
  }

  let parsed = null;
  try {
    parsed = JSON.parse(saved);
  } catch (error) {
    parsed = null;
  }

  if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.loot)) {
    return;
  }

  for (let i = 0; i < parsed.loot.length; i++) {
    const item = parsed.loot[i];
    if (isValidLootItem(item)) {
      loot.push({ name: item.name, value: item.value, quantity: Math.floor(item.quantity) });
    }
  }

  const savedSize = Number(parsed.partySize);
  if (!Number.isNaN(savedSize) && savedSize >= 1) {
    partySize = Math.floor(savedSize);
  }
}

function addLoot() {
  const name = lootName.value.trim();
  const value = Number(lootValue.value);
  const quantity = Number(lootQuantity.value);

  if (name === "") {
    lootMessage.textContent = "Enter a loot name.";
    return;
  }
  if (lootValue.value.trim() === "" || Number.isNaN(value) || value < 0) {
    lootMessage.textContent = "Loot value must be a number of zero or higher.";
    return;
  }
  if (Number.isNaN(quantity) || quantity < 1) {
    lootMessage.textContent = "Quantity must be at least 1.";
    return;
  }

  loot.push({ name: name, value: value, quantity: Math.floor(quantity) });
  lootMessage.textContent = "";
  saveState();
  updateUI();

  lootName.value = "";
  lootValue.value = "";
  lootQuantity.value = "1";
  lootName.focus();
}

function removeLoot(index) {
  loot.splice(index, 1);
  saveState();
  updateUI();
}

function handlePartySizeChange() {
  const raw = partySizeInput.value.trim();
  const parsed = Number(raw);
  if (raw !== "" && !Number.isNaN(parsed) && parsed >= 1) {
    partySize = Math.floor(parsed);
    saveState();
  }
  updateUI();
}

function resetAll() {
  loot = [];
  partySize = 1;
  localStorage.removeItem(STORAGE_KEY);
  partySizeInput.value = partySize;
  lootMessage.textContent = "";
  updateUI();
}

// Single place that reads state and rebuilds the interface. Never touches storage
// or the network.
function updateUI() {
  const raw = partySizeInput.value.trim();
  const parsed = Number(raw);
  const partyValid = raw !== "" && !Number.isNaN(parsed) && parsed >= 1;

  let total = 0;
  for (let i = 0; i < loot.length; i++) {
    total += loot[i].value * loot[i].quantity;
  }

  lootRows.innerHTML = "";
  for (let i = 0; i < loot.length; i++) {
    const row = document.createElement("div");
    row.className = "loot-row";

    const nameCell = document.createElement("div");
    nameCell.className = "loot-cell";
    nameCell.textContent = loot[i].name;

    const valueCell = document.createElement("div");
    valueCell.className = "loot-cell";
    valueCell.textContent = loot[i].value.toFixed(2);

    const quantityCell = document.createElement("div");
    quantityCell.className = "loot-cell";
    quantityCell.textContent = loot[i].quantity;

    const actionCell = document.createElement("div");
    actionCell.className = "loot-cell";
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    // let binds i per row, so each button removes its own item.
    removeBtn.addEventListener("click", function () {
      removeLoot(i);
    });
    actionCell.appendChild(removeBtn);

    row.appendChild(nameCell);
    row.appendChild(valueCell);
    row.appendChild(quantityCell);
    row.appendChild(actionCell);
    lootRows.appendChild(row);
  }

  const hasLoot = loot.length > 0;
  totalLoot.textContent = total.toFixed(2);
  splitTotalLoot.textContent = total.toFixed(2);
  lootPerMember.textContent = (partyValid ? total / partySize : 0).toFixed(2);

  partyMessage.textContent = partyValid ? "" : "Party size must be 1 or greater.";

  noLootMessage.classList.toggle("hidden", hasLoot);
  lootTable.classList.toggle("hidden", !hasLoot);
  totalRow.classList.toggle("hidden", !hasLoot);

  const stateValid = hasLoot && partyValid;
  splitResults.classList.toggle("hidden", !stateValid);
  splitLootBtn.disabled = !stateValid;
}

function splitLoot() {
  updateUI();
}

function setServerMessage(text, isError) {
  serverMessage.textContent = text;
  serverMessage.classList.toggle("error", isError === true);
}

// Sends a read-only copy of the current state. Does not mutate, calculate,
// persist, or render. The route id and payload id are the same constant.
function syncToServer() {
  const payload = {
    studentId: STUDENT_ID,
    state: {
      loot: loot,
      partySize: partySize
    }
  };

  setServerMessage("Syncing to server...", false);

  fetch(SAVE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Server responded with " + response.status);
      }
      return response.json();
    })
    .then(function (data) {
      if (data.status === "saved") {
        setServerMessage("State synced to the server.", false);
      } else {
        setServerMessage("The server did not confirm the save.", true);
      }
    })
    .catch(function (error) {
      setServerMessage("Could not reach the server to sync.", true);
    });
}

// Fetch, then verify every property before assigning. Order on success is
// verify, assign, save locally, updateUI(). Failure leaves state untouched.
function loadFromServer() {
  setServerMessage("Loading from server...", false);

  fetch(LOAD_URL)
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Server responded with " + response.status);
      }
      return response.json();
    })
    .then(function (data) {
      if (data.status === "empty") {
        setServerMessage("No saved state found on the server.", false);
        return;
      }

      const validShape = data.status === "loaded"
        && data.studentId === STUDENT_ID
        && data.state
        && typeof data.state === "object"
        && Array.isArray(data.state.loot);
      const sizeNumber = data.state ? Number(data.state.partySize) : NaN;

      if (!validShape || Number.isNaN(sizeNumber) || sizeNumber < 1) {
        setServerMessage("Server data was invalid; nothing changed.", true);
        return;
      }

      // Build a verified copy first; only assign once verification is complete.
      const verified = [];
      for (let i = 0; i < data.state.loot.length; i++) {
        const item = data.state.loot[i];
        if (isValidLootItem(item)) {
          verified.push({
            name: item.name,
            value: item.value,
            quantity: Math.floor(item.quantity)
          });
        }
      }

      loot = verified;
      partySize = Math.floor(sizeNumber);
      partySizeInput.value = partySize;
      saveState();
      updateUI();
      setServerMessage("Loaded saved state from the server.", false);
    })
    .catch(function (error) {
      setServerMessage("Could not load from the server.", true);
    });
}

addLootBtn.addEventListener("click", addLoot);
splitLootBtn.addEventListener("click", splitLoot);
resetBtn.addEventListener("click", resetAll);
partySizeInput.addEventListener("input", handlePartySizeChange);
syncBtn.addEventListener("click", syncToServer);
loadBtn.addEventListener("click", loadFromServer);

// Lifecycle on load: restore local state, mirror party size into the field, render.
restoreState();
partySizeInput.value = partySize;
updateUI();
