import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { assessCandidate, nearestPhaseAnchor, spectralRms } from "../src/features/mysterion/visuals/relational-model.ts";

const candidate = {
  errors: [.1, .1, .1, .1, .1],
  memory: .25, potential: .75,
  phase: 45, anchors: 8, phaseTolerance: 5, resonanceLimit: .1,
};
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} close to ${b}`);

test("five equal channel errors reproduce their magnitude; optional weights have the stated RMS", () => {
  near(spectralRms(candidate.errors), .1);
  near(spectralRms([1, 0, 0, 0, 0]), Math.sqrt(.2));
  near(spectralRms([1, 0, 0, 0, 0], [4, 1, 1, 1, 1]), Math.sqrt(.5));
  near(spectralRms([1, 0, 0, 0, 0], [1e308, 1e308, 0, 0, 0]), Math.sqrt(.5));
  assert.equal(spectralRms([1, 0, 0, 0, 0], [0, 1, 1, 1, 1]), 0);
});

test("nearest phase wraps through zero and works on both sides of anchor boundaries", () => {
  assert.deepEqual(nearestPhaseAnchor(359, 8), { angle: 0, distance: 1 });
  assert.deepEqual(nearestPhaseAnchor(-1, 8), { angle: 0, distance: 1 });
  assert.deepEqual(nearestPhaseAnchor(360, 8), { angle: 0, distance: 0 });
  assert.deepEqual(nearestPhaseAnchor(44, 8), { angle: 45, distance: 1 });
  assert.deepEqual(nearestPhaseAnchor(46, 8), { angle: 45, distance: 1 });
  assert.deepEqual(nearestPhaseAnchor(22.5, 8), { angle: 45, distance: 22.5 });
});

test("Green balance, White ideal, and criterion eligibility remain separate", () => {
  const greenOnly = assessCandidate({ ...candidate, errors: [.6, .6, .6, .6, .6], memory: .5, potential: .5 });
  assert.equal(greenOnly.gap, 0);
  assert.equal(greenOnly.whiteNow, false);
  assert.equal(greenOnly.eligible, false);
  const whiteOnly = assessCandidate({ ...candidate, errors: [0, 0, 0, 0, 0], phase: 20 });
  assert.equal(whiteOnly.coherence, 1);
  assert.equal(whiteOnly.whiteNow, true);
  assert.equal(whiteOnly.spectrumAligned, true);
  assert.equal(whiteOnly.phaseAligned, false);
  assert.equal(whiteOnly.eligible, false);
  const imperfect = assessCandidate(candidate);
  assert.equal(imperfect.gap, .5);
  assert.equal(imperfect.whiteNow, false);
  assert.equal(imperfect.eligible, true);
});

test("eligibility uses inclusive thresholds and does not confuse phase with spectrum", () => {
  assert.equal(assessCandidate({ ...candidate, phase: 50 }).eligible, true);
  assert.equal(assessCandidate({ ...candidate, phase: 50.01 }).eligible, false);
  const noisy = assessCandidate({ ...candidate, resonanceLimit: .099 });
  assert.equal(noisy.phaseAligned, true);
  assert.equal(noisy.spectrumAligned, false);
  assert.equal(noisy.eligible, false);
});

test("malformed or unbounded quantities are rejected", () => {
  for (const errors of [[1.01, 0, 0, 0, 0], [NaN, 0, 0, 0, 0], [1]]) {
    assert.throws(() => spectralRms(errors), RangeError);
  }
  for (const weights of [[-1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [1, Infinity, 1, 1, 1]]) {
    assert.throws(() => spectralRms(candidate.errors, weights), RangeError);
  }
  assert.throws(() => nearestPhaseAnchor(0, 0), RangeError);
  assert.throws(() => nearestPhaseAnchor(Infinity, 8), RangeError);
  assert.throws(() => assessCandidate({ ...candidate, memory: -1 }), RangeError);
});

test("unit-domain boundaries are exact and increasing any positive-weight channel never improves coherence", () => {
  assert.equal(spectralRms([0, 0, 0, 0, 0]), 0);
  assert.equal(spectralRms([1, 1, 1, 1, 1]), 1);
  for (let channel = 0; channel < 5; channel++) {
    const low = [.25, .25, .25, .25, .25];
    const high = [...low];
    high[channel] = .75;
    assert.ok(spectralRms(high) > spectralRms(low));
    assert.deepEqual(assessCandidate({ ...candidate, errors: high }), assessCandidate({ ...candidate, errors: high }));
  }
});

test("a nonzero representable tiny discrepancy is not the White ideal", () => {
  const tiny = [1e-200, 0, 0, 0, 0];
  const result = assessCandidate({ ...candidate, errors: tiny });
  assert.ok(result.resonanceError > 0);
  assert.ok(Math.abs(result.resonanceError / (1e-200 / Math.sqrt(5)) - 1) < 1e-12);
  assert.equal(result.whiteNow, false);
});

test("a sparse runtime array is not a valid five-channel input", () => {
  const sparse = Array(5);
  sparse[0] = 1;
  assert.throws(() => spectralRms(sparse), RangeError);
  assert.throws(() => spectralRms(candidate.errors, sparse), RangeError);
});

test("Circleunchain v0.1 portable vectors exercise the production lesson kernel", () => {
  const fixture = JSON.parse(readFileSync(new URL(
    "../docs/circleunchain/math-v0.1.vectors.json", import.meta.url,
  ), "utf8"));
  assert.equal(fixture.profile, "circleunchain.math.educational.v0.1");
  for (const { id, input, expected } of fixture.vectors) {
    const result = assessCandidate(input);
    for (const field of ["gap", "resonanceError", "coherence", "phaseAligned", "spectrumAligned", "whiteNow", "eligible"]) {
      if (typeof expected[field] === "number") {
        assert.ok(Math.abs(result[field] - expected[field]) <= fixture.numericAbsoluteTolerance, `${id}: ${field}`);
      } else {
        assert.equal(result[field], expected[field], `${id}: ${field}`);
      }
    }
    near(result.anchor.angle, expected.anchor.angle);
    near(result.anchor.distance, expected.anchor.distance);
  }
});

test("finite extreme weights keep representable results and respect the unit bound", () => {
  const lo = Number.MIN_VALUE;
  const hi = Number.MAX_VALUE;
  const result = spectralRms([1, 0, 0, 0, 0], [lo, hi, 0, 0, 0]);
  assert.equal(result, Math.sqrt(lo) / Math.sqrt(hi));
  assert.ok(result > 0);
  for (const weights of [[1, 12, 3, 4, 5], [lo, hi, lo, 1, hi], [5, 3, 4, 2, 1]]) {
    assert.equal(spectralRms([1, 1, 1, 1, 1], weights), 1);
  }
});
