import { useId, useState } from "react";
import { Lab, LabSlider } from "./LabControls";
import { fullTurnSamples, projectTorusPoint, torusPoint } from "./model";

const defaultTilt = 38;
const defaultThickness = 37;
const majorRadius = 1;
const ringAngles = fullTurnSamples(12).slice(0, -1);
const tubeAngles = fullTurnSamples(8).slice(0, -1);
const segments = fullTurnSamples(72);

export function ToroidalGeometry() {
  const [tilt, setTilt] = useState(defaultTilt);
  const [thickness, setThickness] = useState(defaultThickness);
  const id = useId();
  const radius = majorRadius * thickness / 100;
  const scale = 81;
  const wire = (angle: number, aroundOpening: boolean) => segments.map((sample, i) => {
    const [u, v] = aroundOpening ? [sample, angle] : [angle, sample];
    const [px, py] = projectTorusPoint(torusPoint(majorRadius, radius, u, v), tilt);
    return `${i === 0 ? "M" : "L"}${(214 + px * scale).toFixed(2)},${(129 - py * scale).toFixed(2)}`;
  }).join(" ");

  return (
    <Lab
      index="02"
      title="Toroidal geometry"
      intro="Turn a ring-shaped surface and follow its two kinds of closed paths: around the opening and around the tube."
      reset={() => { setTilt(defaultTilt); setThickness(defaultThickness); }}
      controls={
        <>
          <LabSlider label="Tilt from face-on" value={tilt} display={`${tilt}°`} min={0} max={80} onChange={setTilt} />
          <LabSlider label="Tube radius relative to ring" value={thickness} display={`${thickness}%`} min={15} max={52} onChange={setThickness} />
          <div className="border-t border-slate-700 pt-3 text-sm leading-relaxed text-slate-300">
            <p>Inner radius: <strong className="text-slate-100">{(majorRadius - radius).toFixed(2)}</strong></p>
            <p>Outer radius: <strong className="text-slate-100">{(majorRadius + radius).toFixed(2)}</strong></p>
            <p className="mt-1">Both radii are measured from the center in the ring’s plane.</p>
          </div>
        </>
      }
      caption={
        <>
          <span className="block font-semibold text-slate-100">Solid paths circle the opening. Dashed paths circle the tube.</span>
          Varying the tube radius changes the surface; tilting changes only the view. This model uses two independent angles, one per family of paths. Color follows the Federation’s symbolic palette, from dark roots to white at the crown. It does not measure light or imply a field or flow.
          <span className="mt-2 block">Cross-section: distance from the central axis is <code className="text-lime-200">R + r cos(v)</code>, and height above the ring plane is <code className="text-lime-200">r sin(v)</code>. R is the major radius and r is the tube radius.</span>
        </>
      }
    >
      <svg viewBox="0 0 428 258" role="img" aria-labelledby={`${id}-title ${id}-desc`} className="block h-auto w-full">
        <title id={`${id}-title`}>Wireframe projection of a torus</title>
        <desc id={`${id}-desc`}>The torus is tilted {tilt} degrees from face-on. Its tube radius is {thickness} percent of the major radius. Solid and dashed loops show the two independent angles of the surface.</desc>
        <defs>
          <linearGradient id={`${id}-spectrum`} gradientUnits="userSpaceOnUse" x1="214" x2="214" y1="249" y2="9">
            <stop offset="0%" stopColor="#151a20" />
            <stop offset="20%" stopColor="#4ade80" />
            <stop offset="38%" stopColor="#fb7185" />
            <stop offset="59%" stopColor="#60a5fa" />
            <stop offset="81%" stopColor="#c4b5fd" />
            <stop offset="100%" stopColor="#fff" />
          </linearGradient>
        </defs>
        <path d="M214,8 V250 M80,129 H348" stroke="#475569" strokeDasharray="3 5" fill="none" />
        <g fill="none" stroke={`url(#${id}-spectrum)`} strokeWidth="1.65" strokeLinecap="round">
          {tubeAngles.map((angle, index) => <path key={angle} d={wire(angle, true)} opacity={index === 0 ? 1 : 0.67} />)}
        </g>
        <g fill="none" stroke="#cbd5e1" strokeWidth="1.15" strokeDasharray="3 2" opacity="0.68">
          {ringAngles.map((angle) => <path key={angle} d={wire(angle, false)} />)}
        </g>
      </svg>
    </Lab>
  );
}
