import { useId, useState } from "react";
import { LabSlider } from "./LabControls";
import { fullTurnSamples, projectTorusPoint, torusPoint } from "./model";
import { assessCandidate, type Candidate, type Spectrum } from "./relational-model";

const channels = [
  { label: "Black · entropic discrepancy", color: "#94a3b8" },
  { label: "Red · retrodictive discrepancy", color: "#fb7185" },
  { label: "Green · Biozoe ecological alignment error", color: "#4ade80" },
  { label: "Blue · predictive discrepancy", color: "#60a5fa" },
  { label: "Violet · quantum-edge uncertainty", color: "#c4b5fd" },
] as const;

const initial: Candidate = {
  errors: [.35, .22, .42, .18, .31],
  memory: .28,
  potential: .72,
  phase: 17,
  anchors: 8,
  phaseTolerance: 8,
  resonanceLimit: .2,
};

const presets: { title: string; state: Candidate }[] = [
  { title: "Green balance, errors remain", state: { ...initial, memory: .5, potential: .5, phase: 0 } },
  { title: "Eligible, imperfect candidate", state: { ...initial, errors: [.1, .2, .1, .05, .15], phase: 45 } },
  { title: "White Now, phase fails", state: { ...initial, errors: [0, 0, 0, 0, 0] } },
];

const pct = (value: number) => `${(value * 100).toFixed(1)}%`;
const degrees = (angle: number) => `${angle.toFixed(1)}°`;
const button = "min-h-11 rounded-lg border border-slate-600 px-3 py-2 text-left text-sm font-medium text-white hover:border-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300";
const panel = "min-w-0 space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4";
const samples = fullTurnSamples(64);
const tubeOffsets = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2];

function plotPoint(u: number, v: number) {
  const [x, y] = projectTorusPoint(torusPoint(1, .28, u, v), 26);
  return [180 + x * 97, 120 - y * 97] as const;
}

function returnLine(v: number) {
  return samples.map((u, index) => {
    const [x, y] = plotPoint(u, v);
    return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

const returnLines = tubeOffsets.map(returnLine);

export function RelationalKnowledge() {
  const [candidate, setCandidate] = useState(initial);
  const id = useId();
  const result = assessCandidate(candidate);
  const [phaseX, phaseY] = plotPoint(candidate.phase * Math.PI / 180, 0);
  const [targetX, targetY] = plotPoint(result.anchor.angle * Math.PI / 180, 0);

  function update(key: Exclude<keyof Candidate, "errors">, value: number) {
    setCandidate((old) => ({ ...old, [key]: value }));
  }

  function updateError(index: number, value: number) {
    setCandidate((old) => {
      const next: [...Spectrum] = [...old.errors];
      next[index] = value / 100;
      return { ...old, errors: next };
    });
  }

  return (
    <section aria-labelledby={`${id}-heading`} className="space-y-5 rounded-3xl border border-slate-700 bg-slate-950 p-4 text-slate-100 sm:p-7">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-200">Connected offline model</p>
        <h2 id={`${id}-heading`} className="font-display text-2xl font-semibold text-white sm:text-4xl">The Eternal Now resonance lab</h2>
        <p className="max-w-prose leading-relaxed text-slate-300">Follow one candidate from its roots in memory, through the green trunk of local evaluation, to the crown of possible futures. The toroidal loop depicts a return to the roots; the lab does not simulate a physical flow.</p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Model examples">
        {presets.map(({ title, state }) => <button key={title} type="button" className={button} onClick={() => setCandidate(state)}>{title}</button>)}
        <button type="button" className={button} onClick={() => setCandidate(initial)}>Reset connected model</button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <figure className={panel}>
          <svg viewBox="0 0 360 245" className="block h-auto w-full" role="img" aria-labelledby={`${id}-tree ${id}-description`}>
            <title id={`${id}-tree`}>Tree of Emergence with an integrated toroidal return</title>
            <desc id={`${id}-description`}>{`Red roots connect through the green trunk to violet branches. The green outline opens as the projection gap grows; the return paths brighten as modeled coherence increases. Candidate phase is ${degrees(candidate.phase)} and its nearest phase anchor is ${degrees(result.anchor.angle)}.`}</desc>
            <defs>
              <linearGradient id={`${id}-flow`} x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="38%" stopColor="#fb7185" />
                <stop offset="65%" stopColor="#60a5fa" />
                <stop offset="84%" stopColor="#c4b5fd" />
                <stop offset="100%" stopColor="#f8fafc" />
              </linearGradient>
            </defs>
            <g fill="none" stroke={`url(#${id}-flow)`} strokeWidth="1.4" opacity={0.35 + result.coherence * 0.65}>
              {returnLines.map((d) => <path key={d} d={d} />)}
            </g>
            <g fill="none" strokeLinecap="round">
              <path d="M180 167 Q168 188 128 200 M180 167 Q196 192 240 201 M180 175 L180 218 M171 182 Q149 182 148 205" stroke="#fb7185" strokeWidth="3" />
              <path d="M180 167 Q190 142 180 117 T180 82" stroke="#4ade80" strokeWidth="7" />
              <path d="M182 108 Q144 88 119 59 M181 102 Q219 79 248 48 M180 92 Q179 64 173 42 M155 89 Q143 70 146 52 M212 83 Q224 68 219 55" stroke="#c4b5fd" strokeWidth="3" />
            </g>
            <circle cx="182" cy="123" r="6" fill="#052e16" stroke="#86efac" strokeWidth="2" />
            <circle cx="182" cy="123" r={9 + 22 * result.gap} fill="none" stroke="#86efac" strokeDasharray="3 3" strokeWidth="1.5" />
            <path d={`M${targetX - 5},${targetY} h10 m-5,-5 v10`} stroke="#f8fafc" strokeWidth="2.5" />
            <circle cx={phaseX} cy={phaseY} r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
          </svg>
          <figcaption className="text-sm leading-relaxed text-slate-300">
            Red roots: memory. Green trunk: local evaluation. Violet crown: possible futures. The dashed green ring grows with the projection gap. Brighter returns indicate higher coherence. The dot marks your phase; the cross marks the nearest anchor. The colors are symbolic, not wavelengths or evidence of a physical field.
          </figcaption>
        </figure>
        <div className={panel}>
          <h3 className="font-display text-lg font-semibold text-white">Read the candidate</h3>
          <dl className="space-y-3 text-sm leading-relaxed">
            <div><dt className="font-semibold text-emerald-200">Green Now · projection gap</dt><dd>{pct(result.gap)} apart. Zero means the two local summaries agree; they can agree and still be wrong.</dd></div>
            <div><dt className="font-semibold text-white">White Now · spectral coherence</dt><dd>{pct(result.coherence)} coherence, {pct(result.resonanceError)} spectral error. {result.whiteNow ? "The White Now ideal is reached in this model." : "The White Now ideal requires zero error in all five channels."}</dd></div>
            <div><dt className="font-semibold text-sky-200">Nearest phase anchor</dt><dd>{degrees(result.anchor.angle)}, with a circular distance of {degrees(result.anchor.distance)}.</dd></div>
          </dl>
          <div className="rounded-lg border border-slate-600 bg-slate-950 p-3" role="status" aria-atomic="true">
            <p className="font-semibold text-white">{result.eligible ? "Eligible in this model" : "Not eligible in this model"}</p>
            <p className="mt-1 text-sm text-slate-300">Phase: {result.phaseAligned ? "passes" : "fails"}. Spectrum: {result.spectrumAligned ? "passes" : "fails"}.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <fieldset className={panel}>
          <legend className="px-2 font-semibold text-white">Five symbolic channels</legend>
          {channels.map(({ label, color }, index) => (
            <div key={label} className="border-l-2 pl-2" style={{ borderColor: color }}>
              <LabSlider label={label} value={Math.round(candidate.errors[index] * 100)} display={pct(candidate.errors[index])} min={0} max={100} onChange={(value) => updateError(index, value)} />
            </div>
          ))}
        </fieldset>
        <div className="grid gap-4">
          <fieldset className={panel}>
            <legend className="px-2 font-semibold text-white">Green Now · compare projections</legend>
            <LabSlider label="Memory estimate" value={Math.round(candidate.memory * 100)} display={pct(candidate.memory)} min={0} max={100} onChange={(value) => update("memory", value / 100)} />
            <LabSlider label="Possible successor estimate" value={Math.round(candidate.potential * 100)} display={pct(candidate.potential)} min={0} max={100} onChange={(value) => update("potential", value / 100)} />
          </fieldset>
          <fieldset className={panel}>
            <legend className="px-2 font-semibold text-white">Proof-of-Resurrection · set the toy rule</legend>
            <LabSlider label="Candidate phase" value={candidate.phase} display={degrees(candidate.phase)} min={0} max={360} onChange={(value) => update("phase", value)} />
            <LabSlider label="Anchor count" value={candidate.anchors} display={String(candidate.anchors)} min={4} max={24} onChange={(value) => update("anchors", value)} />
            <LabSlider label="Phase tolerance" value={candidate.phaseTolerance} display={degrees(candidate.phaseTolerance)} min={0} max={45} onChange={(value) => update("phaseTolerance", value)} />
            <LabSlider label="Resonance error limit" value={Math.round(candidate.resonanceLimit * 100)} display={pct(candidate.resonanceLimit)} min={0} max={100} onChange={(value) => update("resonanceLimit", value / 100)} />
          </fieldset>
        </div>
      </div>

      <details className={panel}>
        <summary className="min-h-11 cursor-pointer rounded py-2 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300">How the model calculates its result</summary>
        <p className="text-sm leading-relaxed text-slate-300">The five channel inputs are assigned teaching values, not measurements of entropy, ecology, prediction, or quantum uncertainty. Each is bounded from 0 to 1. All five weights here are equal.</p>
        <dl className="space-y-3 text-sm leading-relaxed text-slate-300">
          <div><dt className="font-semibold text-white">Green Now gap</dt><dd><code className="break-words text-emerald-200">Γ = |U⁻ − U⁺|</code>, the absolute distance between two summaries on one scale.</dd></div>
          <div><dt className="font-semibold text-white">Resonance error and coherence</dt><dd><code className="break-words text-emerald-200">R = √[(eK² + eR² + eG² + eB² + eV²) / 5]; C = 1 − R</code>. White Now is the zero-error case, R = 0.</dd></div>
          <div><dt className="font-semibold text-white">Circular phase distance</dt><dd><code className="break-words text-emerald-200">ΛN = &#123;360° × k/N : k = 0, …, N − 1&#125;</code>. For each anchor λ, wrap φ − λ into [−180°, 180°]; δ is the smallest absolute wrapped difference.</dd></div>
          <div><dt className="font-semibold text-white">Eligibility</dt><dd><code className="break-words text-emerald-200">δ ≤ η and R ≤ ε</code>. Phase tolerance η is in degrees; spectral threshold ε is a normalized proportion. Green balance is reported separately.</dd></div>
        </dl>
        <p className="text-sm leading-relaxed text-slate-300">The successor estimate represents a possible next state, not information from the future. Nothing here measures an ecological outcome, proves consensus or safety, or authorizes a wallet, validator, or monetary action.</p>
      </details>
    </section>
  );
}
