// Where things stand on the map of players. Apart from the picture, so that tests/spots.mjs can ask it.

/** A round step for the lines: 100, 200, 500, 1000 … so that four to eight of them cross the map. */
export function step(size: number): number {
    const rough = Math.max(size, 1) / 6;
    const ten = 10 ** Math.floor(Math.log10(rough));
    return ten * ([1, 2, 5].find((one) => ten * one >= rough) ?? 10);
}

/** What is shown: everybody, with room around them, never closer than 400 and always as wide as high. */
export function area(spots: [number, number][]): { west: number; north: number; size: number } {
    const [x, y] = [spots.map((one) => one[0]), spots.map((one) => one[1])];
    const [west, east, south, north] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
    const size = Math.max(400, Math.max(east - west, north - south) * 1.3);
    return { west: (west + east) / 2 - size / 2, north: (north + south) / 2 + size / 2, size };
}

/** How far a name may stand above or below its dot, in hundredths of the map: nearest first, the right side before the left. */
const PLACES = [0, 2, 4, 6, 8, 10, 12].flatMap((far) => [false, true].flatMap((left) => (far ? [far, -far] : [0]).map((lower) => ({ left, lower }))));

/** Where each name stands, so that it covers neither another name nor another dot. `null`: no room close to the dot, the list of players has it. */
export function names(spots: [number, number][], west: number, north: number, size: number, long: number[] = []): ({ left: boolean; lower: number } | null)[] {
    const dots = spots.map(([x, y]) => ({ x: ((x - west) / size) * 100, at: ((north - y) / size) * 100 }));
    // What a name takes at most, on the narrowest phone: a letter about two and a half hundredths, and never more than 30.
    const wide = spots.map((_, n) => Math.min(30, 6 + 2.4 * (long[n] ?? 10)));
    const set: { x: number; at: number; wide: number }[] = [];
    return dots.map((dot, n) => {
        for (const place of PLACES) {
            const [x, at] = [dot.x - (place.left ? wide[n]! : 0), dot.at + place.lower];
            if (x < 0 || x > 100 - wide[n]! || at < 3 || at > 97) continue;
            if (set.some((one) => one.x < x + wide[n]! && x < one.x + one.wide && Math.abs(one.at - at) < 6.5)) continue;
            if (dots.some((one, i) => i !== n && one.x > x - 1 && one.x < x + wide[n]! + 1 && Math.abs(one.at - at) < 4.5)) continue;
            set.push({ x, at, wide: wide[n]! });
            return place;
        }
        return null;
    });
}
