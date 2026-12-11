// Coordinated boom/stick cycle; bucket stays fixed in stick coordinates.
export const CYCLE_SPEED = Math.PI / 2;
export function armMotion(phase, command, dt) {
  const direction = command === 'EXCAVAR' ? 1 : command === 'SOLTAR' ? -1 : 0;
  if (direction && Number.isFinite(dt) && dt > 0) phase = ((phase + direction * CYCLE_SPEED * dt) % (2*Math.PI) + 2*Math.PI) % (2*Math.PI);
  return {phase, boom: -.25*Math.sin(phase), stick: -.42*(1-Math.cos(phase)), bucket: 0};
}
