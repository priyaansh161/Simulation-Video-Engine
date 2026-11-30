// Sample route over the whole map (street -> flight over suburb -> coast -> downtown -> inland to the mountains). Used by map:check.
import { coastZone, downtownZone, cityZone, desertZone, rainforestZone, farmlandZone, landZone, mountainsZone, neighbourhoodZone, suburbZone } from "../../worldmap/zones";
import type { Key } from "../../worldmap/path";

export const ROUTE: Key[] = [
  { t: 0, pos: [3, 1.7, 80], look: [3, 3, 0] },
  { t: 20, pos: [3, 1.7, -40], look: [3, 3, -120] },
  { t: 30, pos: [3, 150, -140], look: [0, 20, -400] },
  { t: 40, pos: [0, 150, -600], look: [0, 10, -900] },
  { t: 50, pos: [0, 12, -950], look: [0, 6, -1100] },
  { t: 60, pos: [380, 14, -950], look: [500, 20, -1000] },
  { t: 75, pos: [-400, 60, -600], look: [-1000, 40, -400] },
  { t: 90, pos: [-1400, 30, 150], look: [-1400, 60, -300] },
];
export const ZONES = () => [landZone(), neighbourhoodZone(), suburbZone(), coastZone(), downtownZone(), cityZone(), mountainsZone(), farmlandZone(), desertZone(), rainforestZone()];

/** 90 s tour of the whole world: street -> suburb -> city ring -> downtown -> coast -> mountains -> farmland -> rainforest -> desert -> sea. */
export const FLY: Key[] = [
  { t: 0, pos: [3, 1.7, 90], look: [3, 3, 0] },
  { t: 4, pos: [3, 3, -20], look: [3, 6, -150] },
  { t: 8, pos: [3, 14, -260], look: [3, 10, -500] },
  { t: 12, pos: [0, 40, -560], look: [150, 25, -700] },
  { t: 16, pos: [200, 130, -640], look: [480, 40, -600] },
  { t: 20, pos: [360, 190, -560], look: [480, 60, -600] },
  { t: 24, pos: [560, 190, -700], look: [480, 70, -600] },
  { t: 28, pos: [400, 45, -880], look: [100, 12, -980] },
  { t: 31, pos: [100, 25, -900], look: [-300, 10, -900] },
  { t: 36, pos: [-700, 60, -800], look: [-1300, 60, -600] },
  { t: 41, pos: [-1500, 260, -450], look: [-1900, 300, -250] },
  { t: 45, pos: [-1900, 400, -250], look: [-1900, 300, 200] },
  { t: 50, pos: [-1850, 300, 600], look: [-1700, 60, 900] },
  { t: 54, pos: [-1650, 50, 1000], look: [-1500, 10, 1130] },
  { t: 58, pos: [-1300, 45, 1050], look: [-900, 35, 900] },
  { t: 62, pos: [-800, 90, 850], look: [-480, 60, 770] },
  { t: 66, pos: [-480, 100, 770], look: [-100, 60, 600] },
  { t: 70, pos: [200, 60, 520], look: [900, 30, 470] },
  { t: 75, pos: [1100, 40, 470], look: [1800, 25, 450] },
  { t: 80, pos: [1800, 60, 380], look: [2400, 40, 380] },
  { t: 85, pos: [2400, 70, 380], look: [3000, 40, 380] },
  { t: 90, pos: [3380, 80, 450], look: [3800, 20, 450] },
];
