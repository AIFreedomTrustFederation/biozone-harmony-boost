import { useId, useState } from "react";
import { Lab, LabSlider } from "./LabControls";
import { peakFrequencyRatio, relativeAmplitude } from "./model";

const defaultDrive = 1;
const defaultDamping = 0.16;
const xMax = 2.5;
const yMax = 7;
const bottom = 166;
const left = 47;
const top = 21;
const right = 403;
const x = (value: number) => left + value / xMax * (right - left);
const y = (value: number) => bottom - value / yMax * (bottom - top);
const xTicks = [0, 0.5, 1, 1.5, 2, 2.5];
const yTicks = [0, 2, 4, 6];

export function SpectralResonance() {
  const [drive, setDrive] = useState(defaultDrive);
  const [damping, setDamping] = useState(defaultDamping);
  const id = useId();
  const current = relativeAmplitude(drive, damping);
  const peak = peakFrequencyRatio(damping);
  const response = Array.from({ length: 161 }, (_, i) => {
    const ratio = i / 160 * xMax;
    return `${i === 0 ? "M" : "L"}${x(ratio).toFixed(2)},${y(relativeAmplitude(ratio, damping)).toFixed(2)}`;
  }).join(" ");

  return (
    <Lab
      index="01"
      title="Spectral resonance"
      intro="Sweep a repeating force across a model oscillator. The curve shows how much it responds compared with the same force applied steadily."
      reset={() => { setDrive(defaultDrive); setDamping(defaultDamping); }}
      controls={
        <>
          <LabSlider label="Driving frequency ratio" value={drive} display={drive.toFixed(2)} min={0} max={xMax} step={0.01} onChange={setDrive} />
          <LabSlider label="Damping ratio" value={damping} display={damping.toFixed(2)} min={0.08} max={0.8} step={0.01} onChange={setDamping} />
          <div className="border-t border-slate-700 pt-3 text-sm leading-relaxed text-slate-300">
            <p><strong className="text-lime-200">{current.toFixed(2)}×</strong> static displacement at the selected ratio.</p>
            <p className="mt-1">Peak at ratio <strong className="text-slate-100">{peak.toFixed(2)}</strong>{peak === 0 ? " (static limit)." : "."}</p>
          </div>
        </>
      }
      caption={
        <>
          <span className="block font-semibold text-slate-100">Solid line: model response. Marker: selected driving frequency.</span>
          At ratio 1 the drive matches the natural frequency. Increase damping to watch the peak flatten. This model describes a driven, damped system, not a measurement of light, a person, or a spiritual state.
          <span className="mt-2 block">Model: <code className="break-words text-lime-200">1 / √((1 − r²)² + (2ζr)²)</code>, where r is the driving frequency ratio and ζ is the damping ratio.</span>
        </>
      }
    >
      <svg viewBox="0 0 428 209" role="img" aria-labelledby={`${id}-title ${id}-desc`} className="block h-auto w-full">
        <title id={`${id}-title`}>Response of a driven, damped oscillator</title>
        <desc id={`${id}-desc`}>Selected frequency ratio {drive.toFixed(2)} and damping ratio {damping.toFixed(2)} give {current.toFixed(2)} times static displacement. The peak occurs at ratio {peak.toFixed(2)}.</desc>
        <g stroke="#475569" strokeWidth="1">
          {yTicks.map((value) => <line key={value} x1={left} x2={right} y1={y(value)} y2={y(value)} />)}
          <line x1={left} x2={left} y1={top} y2={bottom} />
        </g>
        <g fill="#cbd5e1" fontSize="11" fontFamily="system-ui, sans-serif">
          {xTicks.map((value) => <text key={value} x={x(value)} y={bottom + 15} textAnchor="middle">{value}</text>)}
          {yTicks.map((value) => <text key={value} x={left - 8} y={y(value) + 4} textAnchor="end">{value}×</text>)}
          <text x={(left + right) / 2} y="200" textAnchor="middle" fontWeight="600">Driving frequency ÷ natural frequency</text>
          <text transform="translate(12 106) rotate(-90)" textAnchor="middle" fontWeight="600">Relative amplitude</text>
        </g>
        <line x1={x(drive)} x2={x(drive)} y1={top} y2={bottom} stroke="#e2e8f0" strokeDasharray="4 4" opacity="0.8" />
        <path d={response} stroke="#bef264" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={x(drive)} cy={y(current)} r="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.5" />
      </svg>
    </Lab>
  );
}
