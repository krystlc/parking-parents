export const TERRAIN_TYPES = ["rubber", "woodchips", "paved", "grass"] as const;
export type TerrainType = (typeof TERRAIN_TYPES)[number];
