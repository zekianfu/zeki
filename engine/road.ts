/* The blue road on the Peace Ride map (the same curve as #route in PeaceRide.tsx), as points and directions at even distances.
   Asking the browser for these one by one froze slow phones for almost half a second; this takes about a millisecond. */
const CURVES = [
  [655, 930, 600, 700, 800, 560, 770, 430],
  [770, 430, 740, 300, 655, 170, 700, 90],
  [700, 90, 745, 10, 960, 90, 1120, 190],
  [1120, 190, 1280, 290, 1330, 330, 1500, 300],
];
export type Spot = [x: number, y: number, angle: number];

export function measureRoad(steps: number): Spot[] {
  const fine: [number, number, number, number][] = []; let far = 0;                // x, y, distance so far, angle
  for (const [ax, ay, bx, by, cx, cy, dx, dy] of CURVES) for (let i = fine.length ? 1 : 0; i <= 250; i++) {
    const t = i / 250, u = 1 - t, x = u * u * u * ax + 3 * u * u * t * bx + 3 * u * t * t * cx + t * t * t * dx, y = u * u * u * ay + 3 * u * u * t * by + 3 * u * t * t * cy + t * t * t * dy;
    const vx = u * u * (bx - ax) + 2 * u * t * (cx - bx) + t * t * (dx - cx), vy = u * u * (by - ay) + 2 * u * t * (cy - by) + t * t * (dy - cy), p = fine.at(-1);
    if (p) far += Math.hypot(x - p[0], y - p[1]);
    fine.push([x, y, far, Math.atan2(vy, vx) * 180 / Math.PI]);
  }
  let j = 0;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const d = i / steps * far; while (j < fine.length - 2 && fine[j + 1][2] < d) j++;
    const a = fine[j], b = fine[j + 1], f = (d - a[2]) / (b[2] - a[2] || 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[3] + (((b[3] - a[3] + 540) % 360) - 180) * f];
  });
}
