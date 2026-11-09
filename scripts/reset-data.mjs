import fs from "node:fs";
import path from "node:path";

/**
 * A bemutató előtti „gyári” állapot visszaállítása: törli a helyi adatfájlt,
 * így a következő indításnál újra a mintaadatokból épül fel a tár.
 * Futtatás: `pnpm data:reset`
 */
const dir = process.env.STORE_DIR ?? path.join(process.cwd(), ".data");
const file = path.join(dir, "store.json");

if (fs.existsSync(file)) {
  fs.rmSync(file);
  console.log(`Törölve: ${file}`);
} else {
  console.log("Nem volt mit törölni – a tár a következő indításnál mintaadatokból épül fel.");
}
