import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * A tesztek a `@/` rövidítést használhatják, ugyanazt, mint a kód
 * (pl. `@/lib/code` = `src/lib/code.ts`).
 */
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(process.cwd(), "src") },
  },
  test: {
    environment: "node",
  },
});
