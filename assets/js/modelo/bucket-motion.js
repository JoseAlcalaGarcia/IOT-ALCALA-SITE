// Visual rotation only, around the existing bucket hinge (local Z axis).
export const BUCKET_SPEED = Math.PI / 2; // radians/s: one turn in four seconds
export function bucketAngle(angle, command, dt) {
  const direction = command === 'EXCAVAR' ? 1 : command === 'SOLTAR' ? -1 : 0;
  if (!direction || !Number.isFinite(dt) || dt <= 0) return angle;
  const turn = 2 * Math.PI;
  return ((angle + direction * BUCKET_SPEED * dt) % turn + turn) % turn;
}
