export type Point = [number, number];

/**
 * CSS matrix3d that moves the rectangle x, y, w, h of an element (transform-origin 0 0) onto four points
 * on the page: top left, top right, bottom right, bottom left.
 */
export function pinToQuad([x, y, w, h]: number[], [p0, p1, p2, p3]: Point[]): number[] {
  // projective map from the unit square to the four points (Heckbert 1989)
  const [ax, ay] = [p1[0] - p2[0], p1[1] - p2[1]];
  const [bx, by] = [p3[0] - p2[0], p3[1] - p2[1]];
  const [sx, sy] = [p0[0] - p1[0] + p2[0] - p3[0], p0[1] - p1[1] + p2[1] - p3[1]];
  const det = ax * by - bx * ay;
  const g = (sx * by - bx * sy) / det;
  const k = (ax * sy - sx * ay) / det;
  // columns for u = (X - x) / w and v = (Y - y) / h
  const u = [p1[0] - p0[0] + g * p1[0], p1[1] - p0[1] + g * p1[1], g].map((n) => n / w);
  const v = [p3[0] - p0[0] + k * p3[0], p3[1] - p0[1] + k * p3[1], k].map((n) => n / h);
  const o = [p0[0], p0[1], 1].map((n, i) => n - u[i] * x - v[i] * y);
  return [u[0], u[1], 0, u[2], v[0], v[1], 0, v[2], 0, 0, 1, 0, o[0], o[1], 0, o[2]];
}
