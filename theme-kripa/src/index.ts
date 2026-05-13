import type { ThemeContract } from "@kartmint/theme-contracts";
import { sectionRegistry } from "./registry.js";

export const themeKripa: ThemeContract = {
  meta: {
    id: "kripa",
    name: "Kripa",
    version: "0.0.1",
    description: "Devotional store theme — plum, rose & saffron palette with Cormorant Garamond + Nunito Sans typography.",
    author: "Kartmint",
  },
  registry: sectionRegistry,
};

export { sectionRegistry } from "./registry.js";
export type { ThemeContract } from "@kartmint/theme-contracts";
