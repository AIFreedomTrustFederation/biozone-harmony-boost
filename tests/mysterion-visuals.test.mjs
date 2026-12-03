import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

// Exercise the same model module Vite bundles without relying on an experimental Node runner.
const source = readFileSync(new URL("../src/features/mysterion/visuals/model.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
const { relativeAmplitude, peakFrequencyRatio, torusPoint, projectTorusPoint, fullTurnSamples } =
  await import(`data:text/javascript;base64,${Buffer.from(compiled.outputText).toString("base64")}`);

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test("oscillator normalizes the static response and strong damping lowers the response", () => {
  close(relativeAmplitude(0, 0.08), 1);
  close(relativeAmplitude(1, 0.25), 2);
  assert.ok(relativeAmplitude(1, 0.08) > relativeAmplitude(1, 0.4));
  assert.ok(relativeAmplitude(2.5, 0.16) < 1);
});

test("model peak is slightly below natural frequency and falls to the static limit with enough damping", () => {
  const peak = peakFrequencyRatio(0.16);
  assert.ok(peak > 0.9 && peak < 1);
  assert.ok(relativeAmplitude(peak, 0.16) > relativeAmplitude(1, 0.16));
  close(peakFrequencyRatio(0.8), 0);
});

test("torus varies both radii, and both angular paths close", () => {
  const [last] = fullTurnSamples(72).slice(-1);
  close(last, 2 * Math.PI);
  close(torusPoint(1, 0.37, 0, 0)[0], 1.37);
  close(torusPoint(1, 0.37, 0, Math.PI)[0], 0.63);
  const start = torusPoint(1, 0.37, 0, 0);
  torusPoint(1, 0.37, last, 0).forEach((value, i) => close(value, start[i]));
  torusPoint(1, 0.37, 0, last).forEach((value, i) => close(value, start[i]));
});

test("torus tilt changes projection without distorting its underlying coordinates", () => {
  const point = torusPoint(1, 0.37, 0, Math.PI / 2);
  const faceOn = projectTorusPoint(point, 0);
  const edgeOn = projectTorusPoint(point, 90);
  close(faceOn[0], edgeOn[0]);
  close(faceOn[1], 0);
  close(edgeOn[1], -0.37);
  close(point[2], 0.37);
});
