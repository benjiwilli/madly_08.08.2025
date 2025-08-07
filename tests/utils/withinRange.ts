export function withinRange(value, target, relTol = 0.02) {
  const tol = Math.abs(target) * relTol;
  return Math.abs(value - target) <= tol;
}