/** Steady-state displacement divided by static displacement, for linear viscous damping. */
export function relativeAmplitude(frequencyRatio: number, dampingRatio: number) {
  return 1 / Math.hypot(1 - frequencyRatio ** 2, 2 * dampingRatio * frequencyRatio);
}

/** Frequency ratio for maximum displacement amplitude, including the static limit. */
export function peakFrequencyRatio(dampingRatio: number) {
  return Math.sqrt(Math.max(0, 1 - 2 * dampingRatio ** 2));
}

const fullTurn = 2 * Math.PI;

export type Point3D = readonly [number, number, number];

/** u goes around the central opening; v goes around the tube cross-section. */
export function torusPoint(majorRadius: number, tubeRadius: number, u: number, v: number): Point3D {
  const distance = majorRadius + tubeRadius * Math.cos(v);
  return [distance * Math.cos(u), distance * Math.sin(u), tubeRadius * Math.sin(v)];
}

/** Orthographic rotation around the horizontal axis; depth is not screen position. */
export function projectTorusPoint([x, y, z]: Point3D, tiltDegrees: number) {
  const tilt = tiltDegrees * Math.PI / 180;
  return [x, y * Math.cos(tilt) - z * Math.sin(tilt)] as const;
}

export function fullTurnSamples(segments: number) {
  return Array.from({ length: segments + 1 }, (_, i) => i / segments * fullTurn);
}
