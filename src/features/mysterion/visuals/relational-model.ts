export type Spectrum = readonly [number, number, number, number, number];

export type Candidate = {
  errors: Spectrum;
  memory: number;
  potential: number;
  phase: number;
  anchors: number;
  phaseTolerance: number;
  resonanceLimit: number;
};

const equalWeights: Spectrum = [1, 1, 1, 1, 1];
const isUnit = (value: number) => Number.isFinite(value) && value >= 0 && value <= 1;

export function spectralRms(errors: Spectrum, weights = equalWeights) {
  if (errors.length !== 5 || weights.length !== 5 || !Array.from(errors).every(isUnit)
      || !Array.from(weights).every((weight) => Number.isFinite(weight) && weight >= 0)) {
    throw new RangeError("Five unit errors and five finite, nonnegative weights are required.");
  }
  // Root before rescaling: scaling the raw weights first can underflow even
  // when the final weighted RMS is representable.
  const largest = Math.max(...weights);
  if (!largest) throw new RangeError("At least one weight must be positive.");
  const rootMax = Math.sqrt(largest);
  const roots = weights.map((weight) => Math.sqrt(weight) / rootMax);
  const norm = Math.hypot(...roots.map((root, index) => root * errors[index]));
  return Math.min(1, norm / Math.hypot(...roots));
}

export function nearestPhaseAnchor(phase: number, count: number) {
  if (!Number.isFinite(phase) || !Number.isSafeInteger(count) || count < 1) {
    throw new RangeError("A finite phase and a positive integer anchor count are required.");
  }
  const wrapped = ((phase % 360) + 360) % 360;
  const spacing = 360 / count;
  const closestStep = Math.round(wrapped / spacing);
  return { angle: (closestStep % count) * spacing, distance: Math.abs(wrapped - closestStep * spacing) };
}

export function assessCandidate(candidate: Candidate) {
  const { errors, memory, potential, phase, anchors, phaseTolerance, resonanceLimit } = candidate;
  if (![memory, potential, resonanceLimit].every(isUnit)
      || !Number.isFinite(phaseTolerance) || phaseTolerance < 0 || phaseTolerance > 180) {
    throw new RangeError("Projection values and resonance limit must be unit values; phase tolerance must be 0–180°.");
  }

  const gap = Math.abs(memory - potential);
  const resonanceError = spectralRms(errors);
  const anchor = nearestPhaseAnchor(phase, anchors);
  // Inclusive mathematical thresholds; the slack is solely for round-off.
  const phaseAligned = anchor.distance <= phaseTolerance + 1e-12;
  const spectrumAligned = resonanceError <= resonanceLimit + 1e-12;
  return {
    gap,
    resonanceError,
    coherence: 1 - resonanceError,
    whiteNow: errors.every((error) => error === 0),
    anchor,
    phaseAligned,
    spectrumAligned,
    eligible: phaseAligned && spectrumAligned,
  };
}
