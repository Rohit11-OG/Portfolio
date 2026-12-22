const rad = Math.PI / 180;

/** Vertical field of view that makes a `baseAspect` picture fill the view, like CSS object-fit: cover. */
export function coverVfov(baseVfov: number, baseAspect: number, viewAspect: number): number {
  if (viewAspect <= baseAspect) return baseVfov;
  return (2 * Math.atan((Math.tan((baseVfov / 2) * rad) * baseAspect) / viewAspect)) / rad;
}
