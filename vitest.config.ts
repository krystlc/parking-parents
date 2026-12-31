/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

export default getViteConfig({
  test: {
    include: ["tests/{unit,worker}/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
  },
});
