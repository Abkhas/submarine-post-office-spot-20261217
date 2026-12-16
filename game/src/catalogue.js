// THE SUBMARINE POST OFFICE — deterministic plate catalogue.
// 48 mail routes x 14 reef stations x 9 tides = 6,048 plates.
// Every plate paints the same 40 catalogued sea-post specimens twice
// (twin sorting walls); Postmaster Octavia meddles with exactly 16
// of them on the right twin: 96,768 differences, 360 kinds
// (40 specimens x 9 meddles). All counts derived here, audited by
// tools/verify.mjs. No filler: walls, bubbles and brass rails are
// identical on both twins, so every visible change is a meddle.

export const ROUTES = [
  "Kelp Hollow Run","Brine Chapel Line","Moonpool Express","Coral Post Road",
  "Amber Current Route","Sunken Bell Circuit","Pearl Diver's Way","Tidegate Mail Line",
  "Lantern Reef Run","Salt Cathedral Road","Mermaid's Postbag","Anchor Bay Circuit",
  "Foam Crown Express","Deep Post Trench","Seaglass Alley","Harbourmaster's Run",
  "Wreck Letter Line","Blue Hour Circuit","Turtle Ferry Route","Octopus Ink Road",
  "Starfish Sorting Line","Whale Song Express","Barnacle Post Way","Kraken Quay Circuit",
  "Moonlit Buoy Run","Copper Dive Line","Velvet Current Road","Shipwreck Stamp Route",
  "Eel Grass Express","Coral Crown Circuit","Drowned Chapel Line","Pearl Post Trench",
  "Lanternfish Way","Salt Bell Express","Mussel Bank Route","Galleon Mail Road",
  "Foam Letter Circuit","Tidepool Post Line","Amber Reef Express","Seahorse Courier Way",
  "Brine Lantern Run","Sunken Post Road","Kelp Cathedral Line","Moonpool Stamp Circuit",
  "Harbour Light Route","Wreck Post Express","Blue Post Trench","Final Tide Line",
];
export const STATIONS = [
  "Kelp Hollow","Brine Chapel","Moonpool","Coral Gate","Amber Shoal","Sunken Bell",
  "Pearl Diver","Tidegate","Lantern Reef","Salt Cathedral","Anchor Bay","Foam Crown",
  "Seaglass Alley","Whale Song",
];
export const TIDES = [
  "First Tide","Slack Water","Amber Tide","Moon Tide","Foam Tide",
  "Deep Tide","Lantern Tide","Bell Tide","Final Tide",
];
// 40 specimens: [name, shape, hue]
export const SPECIMENS = [
  ["Angelfish","fish",45],["Parrotfish","fish",150],["Clownfish","fish",25],
  ["Blue Tang","fish",215],["Seahorse","seahorse",40],["Pipefish","eel",95],
  ["Moray Eel","eel",120],["Garden Eel","eel",70],["Jellyfish","jelly",300],
  ["Moon Jelly","jelly",265],["Sea Turtle","turtle",130],["Hawksbill","turtle",35],
  ["Hermit Crab","crab",15],["Fiddler Crab","crab",350],["Starfish","star",30],
  ["Brittle Star","star",275],["Conch Shell","shell",20],["Scallop","shell",330],
  ["Nautilus","shell",200],["Pearl Clam","clam",190],["Giant Clam","clam",160],
  ["Octopus","octopus",285],["Cuttlefish","squid",175],["Squid","squid",240],
  ["Manta Ray","ray",225],["Stingray","ray",255],["Coral Fan","coral",0],
  ["Brain Coral","coral",45],["Sea Anemone","coral",320],["Anchor","anchor",210],
  ["Ship Wheel","wheel",35],["Brass Key","key",48],["Message Bottle","bottle",140],
  ["Sealed Letter","letter",50],["Post Parcel","parcel",28],["Red Mailbox","mailbox",358],
  ["Harbour Buoy","buoy",8],["Lanternfish","fish",190],["Pearl","pearl",320],
  ["Treasure Chest","chest",42],
];
export const MEDDLES = [
  "repainted","vanished","mirrored","grown","shifted",
  "spot-count","pattern-swapped","postmarked","shrunk",
];
export const COLS = 8, ROWS = 5, CELLS = COLS * ROWS; // 40 per twin
export const PER_PLATE = 16;
export const PLATES = ROUTES.length * STATIONS.length * TIDES.length;
export const DIFFERENCES = PLATES * PER_PLATE;
export const KINDS = SPECIMENS.length * MEDDLES.length;

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// Plate p: choose 16 distinct cells, assign meddles round-robin by a
// seeded shuffle so every family lands near 96,768/9 = 10,752.
export function plate(p) {
  const route = Math.floor(p / (STATIONS.length * TIDES.length));
  const station = Math.floor(p / TIDES.length) % STATIONS.length;
  const tide = p % TIDES.length;
  const rand = rng(0x9e3779b9 ^ (p * 2654435761));
  const cells = Array.from({ length: CELLS }, (_, i) => i);
  for (let i = CELLS - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const chosen = cells.slice(0, PER_PLATE).sort((a, b) => a - b);
  const fams = Array.from({ length: PER_PLATE }, (_, i) => (i + p) % MEDDLES.length);
  for (let i = PER_PLATE - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [fams[i], fams[j]] = [fams[j], fams[i]];
  }
  const meddles = chosen.map((cell, i) => ({
    cell, specimen: cell, meddle: fams[i],
    kind: cell * MEDDLES.length + fams[i],
  }));
  return { p, route, station, tide, meddles,
    signature: chosen.join(",") + "|" + fams.join(",") };
}

export function audit() {
  const sigs = new Set();
  const kindCounts = new Array(KINDS).fill(0);
  const familyCounts = new Array(MEDDLES.length).fill(0);
  let differences = 0, minSpacingPx = Infinity;
  // cell pitch on the painted wall: 8 cols over 452px, 5 rows over 300px
  const pitchX = 452 / COLS, pitchY = 300 / ROWS;
  for (let p = 0; p < PLATES; p++) {
    const pl = plate(p);
    sigs.add(pl.signature);
    const seen = new Set();
    for (const m of pl.meddles) {
      if (seen.has(m.cell)) throw new Error("duplicate cell plate " + p);
      seen.add(m.cell);
      kindCounts[m.kind]++; familyCounts[m.meddle]++; differences++;
    }
    const pts = pl.meddles.map(m => [(m.cell % COLS) * pitchX, Math.floor(m.cell / COLS) * pitchY]);
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < minSpacingPx) minSpacingPx = d;
      }
  }
  return { plates: PLATES, differences, kinds: KINDS, perPlate: PER_PLATE,
    uniqueSignatures: sigs.size,
    kindMin: Math.min(...kindCounts), kindMax: Math.max(...kindCounts),
    familyCounts, minSpacingPx: Math.round(minSpacingPx), kindCounts };
}
