// Trim exterior structures around enlarged ground-floor rooms.
export function exteriorWalkSegments(wings, { side, x, centerZ, length, roomWidth, hallX, halfWidth = 2.5 }) {
  let segments = [[centerZ - length / 2, centerZ + length / 2]];
  for (const wing of wings) {
    if (wing.floor !== 0 || wing.side !== side || hallX + wing.depth + .4 < Math.abs(x) - halfWidth) continue;
    const low = wing.z - roomWidth / 2 - .55, high = wing.z + roomWidth / 2 + .55;
    segments = segments.flatMap(([a, b]) => {
      if (b <= low || a >= high) return [[a, b]];
      return [[a, Math.min(b, low)], [Math.max(a, high), b]].filter(([start, end]) => end - start > .6);
    });
  }
  return segments.map(([a, b]) => ({ centerZ: (a + b) / 2, length: b - a }));
}
