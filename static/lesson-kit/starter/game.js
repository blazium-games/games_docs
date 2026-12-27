// The rules of the game. You can finish the lesson without opening this file.
"use strict";

const canvas = document.getElementById("board");
const pen = canvas.getContext("2d");
const status = document.getElementById("status");
const problem = document.getElementById("problem");
const TILE = 40;
const KEYS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};

let player, lit, total, over, left, timer;

// Explain a broken map in words, so a typing mistake is easy to find.
function checkMap() {
  const count = letter => MAP.join("").split(letter).length - 1;
  const wrong = MAP.findIndex(row => row.length !== MAP[0].length);
  if (wrong > 0) return `Row ${wrong + 1} of the map has ${MAP[wrong].length} characters. Row 1 has ${MAP[0].length}. Make them the same.`;
  const strange = MAP.join("").match(/[^#.SLE]/);
  if (strange) return `The map contains "${strange[0]}". Use only # . S L and E.`;
  if (count("S") !== 1) return `The map needs exactly one S. It has ${count("S")}.`;
  if (count("E") !== 1) return `The map needs exactly one E. It has ${count("E")}.`;
  return "";
}

function tile(x, y) {
  return MAP[y]?.[x] ?? "#";
}

function say(text) {
  status.textContent = text;
}

function progress() {
  const time = TIME_LIMIT ? ` Time left: ${left}.` : "";
  return `Lanterns: ${lit.size} of ${total}.${time}`;
}

function start() {
  clearInterval(timer);
  lit = new Set();
  total = MAP.join("").split("L").length - 1;
  over = false;
  left = TIME_LIMIT;
  const row = MAP.findIndex(line => line.includes("S"));
  player = { x: MAP[row].indexOf("S"), y: row };
  say(HINT);
  document.getElementById("count").textContent = progress();
  if (TIME_LIMIT) timer = setInterval(tick, 1000);
  draw();
}

function tick() {
  left -= 1;
  document.getElementById("count").textContent = progress();
  if (left <= 0) finish("Time is up. Press R to try again.");
}

function finish(text) {
  over = true;
  clearInterval(timer);
  say(text);
  draw();
}

function move(dx, dy) {
  if (over || tile(player.x + dx, player.y + dy) === "#") return;
  if (tile(player.x, player.y) === "E") say(HINT);
  player.x += dx;
  player.y += dy;
  const here = tile(player.x, player.y);
  if (here === "L") lit.add(`${player.x},${player.y}`);
  document.getElementById("count").textContent = progress();
  if (here === "E") {
    if (lit.size === total) return finish(`${WIN_TEXT} Press R to play again.`);
    say(`The door is locked. Lanterns to light: ${total - lit.size}.`);
  }
  draw();
}

function circle(x, y, size, color) {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x * TILE + TILE / 2, y * TILE + TILE / 2, size, 0, Math.PI * 2);
  pen.fill();
}

function draw() {
  MAP.forEach((row, y) => [...row].forEach((letter, x) => {
    pen.fillStyle = letter === "#" ? WALL_COLOR : FLOOR_COLOR;
    pen.fillRect(x * TILE, y * TILE, TILE, TILE);
    if (letter === "E") {
      pen.fillStyle = DOOR_COLOR;
      pen.fillRect(x * TILE + 8, y * TILE + 4, TILE - 16, TILE - 4);
    }
    if (letter === "L") {
      circle(x, y, 9, LANTERN_COLOR);
      if (!lit.has(`${x},${y}`)) circle(x, y, 6, FLOOR_COLOR);
    }
  }));
  circle(player.x, player.y, 13, PLAYER_COLOR);
}

document.title = TITLE;
document.getElementById("title").textContent = TITLE;
const mistake = checkMap();
if (mistake) {
  problem.textContent = mistake;
  problem.hidden = false;
  canvas.hidden = true;
  document.getElementById("controls").hidden = true;
} else {
  canvas.width = MAP[0].length * TILE;
  canvas.height = MAP.length * TILE;
  document.addEventListener("keydown", event => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === "r") return start();
    if (!KEYS[key]) return;
    event.preventDefault();
    move(...KEYS[key]);
  });
  document.querySelectorAll("[data-key]").forEach(button =>
    button.addEventListener("click", () => move(...KEYS[button.dataset.key])));
  document.getElementById("again").addEventListener("click", start);
  start();
}
