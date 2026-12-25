// This is the only file you need to change. Save it, then reload the page.

const TITLE = "Lantern Run";
const HINT = "Light every lantern, then find the door.";
const WIN_TEXT = "You made it out!";

// Colors: use a name such as "orange" or a code such as "#ff9f1c".
const FLOOR_COLOR = "#1d2440";
const WALL_COLOR = "#5568a8";
const PLAYER_COLOR = "#7ee0c3";
const LANTERN_COLOR = "#ffc145";
const DOOR_COLOR = "#ff7a90";

// Seconds to finish the level. Use 0 for no time limit.
const TIME_LIMIT = 0;

// The map. Every row must have the same length.
//   #  wall      .  floor      S  start (exactly one)
//   L  lantern   E  door (exactly one)
const MAP = [
  "################",
  "#S..#......L...#",
  "#.#.#.####.###.#",
  "#.#...#..#...#.#",
  "#.#####.L###.#.#",
  "#.....#......#.#",
  "#.###.######.#.#",
  "#.L.#........#E#",
  "################",
];
