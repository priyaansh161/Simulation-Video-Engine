// Model library registry (GLBs in public/models/lib/, credits in CREDITS.md). All CC0 / CC-BY, low-poly.
// `h` = a sensible real-world height in metres; `pick` = child indices to keep when the GLB is a multi-item pack.
export type ModelDef = { file: string; h: number; pick?: number[]; yaw?: number; kind: "tree" | "car" | "bus" | "building" | "prop" | "rock" };
const f = (n: string) => `models/lib/${n}.glb`;
export const MODELS = {
  // trees
  pine: { file: f("tree_pine"), h: 9, kind: "tree" }, pine2: { file: f("tree_pine2"), h: 8, kind: "tree" },
  coconut: { file: f("tree_coconut"), h: 9, kind: "tree" }, leaf: { file: f("tree_leaf"), h: 7, kind: "tree" },
  birch: { file: f("tree_birch"), h: 8, kind: "tree" }, birch2: { file: f("tree_birch2"), h: 8, kind: "tree" },
  // vehicles (height-fit: roof = top surface for foot contact)
  bmw: { file: f("car_bmw"), h: 1.4, kind: "car" }, saratoga: { file: f("car_saratoga"), h: 1.5, kind: "car" },
  pickup: { file: f("car_pickup"), h: 1.8, kind: "car" }, sports: { file: f("car_sports"), h: 1.2, kind: "car" },
  bus: { file: f("bus_city"), h: 3.2, kind: "bus" },
  // buildings
  asianTower: { file: f("bld_asian_tower"), h: 60, kind: "building" },
  nyB1: { file: f("bldpack_ny"), h: 70, pick: [0], kind: "building" }, nyB2: { file: f("bldpack_ny"), h: 55, pick: [1], kind: "building" },
  nyB3: { file: f("bldpack_ny"), h: 90, pick: [2], kind: "building" }, nyB4: { file: f("bldpack_ny"), h: 45, pick: [3], kind: "building" },
  nightA: { file: f("bldpack_night"), h: 80, pick: [0], kind: "building" },
  // landmarks (flat-restyled; height = real height)
  qutub: { file: f("lm_qutub"), h: 72.5, kind: "building" }, eiffel: { file: f("lm_eiffel"), h: 330, kind: "building" }, burj: { file: f("lm_burj"), h: 828, kind: "building" },
  burjOpen: { file: f("lm_burj"), h: 828, kind: "building" }, // no deck: shaft ends 2 m below the top so a <DeformableSlab> is the roof
  // street furniture
  lamp: { file: f("prop_lamp"), h: 6, kind: "prop" }, lamp2: { file: f("prop_lamp2"), h: 6, kind: "prop" },
  bench: { file: f("prop_bench"), h: 0.9, kind: "prop" }, hydrant: { file: f("prop_hydrant"), h: 0.8, kind: "prop" },
  trashcan: { file: f("prop_trashcan"), h: 1.0, kind: "prop" }, busStop: { file: f("prop_busstop"), h: 2.8, kind: "prop" },
  signPost: { file: f("prop_bench"), h: 2.5, kind: "prop" }, mailbox: { file: f("prop_bench"), h: 1.3, kind: "prop" }, waterTank: { file: f("prop_bench"), h: 5.4, kind: "prop" },
  vent: { file: f("prop_bench"), h: 1.2, kind: "prop" }, solar: { file: f("prop_bench"), h: 1.0, kind: "prop" }, flag: { file: f("prop_bench"), h: 2.4, kind: "prop" },
  lander: { file: f("prop_bench"), h: 3.9, kind: "prop" }, rover: { file: f("prop_bench"), h: 2.4, kind: "prop" },
  stool: { file: f("prop_bench"), h: 0.45, kind: "prop" }, planter: { file: f("prop_bench"), h: 1.4, kind: "prop" },
  // rocks (Moon / Mars scatter): children 13..16 of the forest pack, plus a stylised rock pack
  rockA: { file: f("treepack_forest"), h: 1, pick: [13], kind: "rock" }, rockB: { file: f("treepack_forest"), h: 1, pick: [14], kind: "rock" },
  rockC: { file: f("treepack_forest"), h: 1, pick: [15], kind: "rock" }, rockD: { file: f("treepack_forest"), h: 1, pick: [16], kind: "rock" },
  rockE: { file: f("rocks_stylized"), h: 1, kind: "rock" },
} satisfies Record<string, ModelDef>;
export type ModelName = keyof typeof MODELS;
