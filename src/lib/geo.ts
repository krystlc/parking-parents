export type Coordinates = readonly [latitude: number, longitude: number];

/** Distance in km on the surface of the earth. */
export function distanceKm([lat1, lon1]: Coordinates, [lat2, lon2]: Coordinates): number {
  const earthRadius = 6371;
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(radians(lat2 - lat1) / 2) ** 2 +
    Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(radians(lon2 - lon1) / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

interface Place {
  id: string;
  data: { coordinates: Coordinates };
}

/** The nearest other parks, nearest first. */
export function nearbyParks<T extends Place>(current: Place, parks: readonly T[], limit = 3) {
  return parks
    .filter((park) => park.id !== current.id)
    .map((park) => ({ park, distance: distanceKm(current.data.coordinates, park.data.coordinates) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}
