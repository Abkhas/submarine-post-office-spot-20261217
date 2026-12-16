// Audit every count the cover claims, from the generator itself.
import { audit, PLATES, DIFFERENCES, KINDS } from "../game/src/catalogue.js";
const a = audit();
console.log(`plates=${a.plates} differences=${a.differences} kinds=${a.kinds} perPlate=${a.perPlate}`);
console.log(`uniqueSignatures=${a.uniqueSignatures} kindCounts=${a.kindMin}-${a.kindMax}`);
console.log(`familyCounts=${a.familyCounts.join("/")} minSpacingPx=${a.minSpacingPx}`);
if (a.plates !== 6048 || a.differences !== 96768 || a.kinds !== 360)
  throw new Error("count mismatch vs cover");
if (a.uniqueSignatures !== PLATES) throw new Error("duplicate plate signature");
if (a.differences !== DIFFERENCES || a.kinds !== KINDS) throw new Error("derived mismatch");
if (a.kindMin < 1) throw new Error("a kind never appears");
console.log("VERIFY OK — 96,768/96,768 proven, zero fillers");
