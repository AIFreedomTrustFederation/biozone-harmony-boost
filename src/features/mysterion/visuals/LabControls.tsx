import { useId, type ReactNode } from "react";

type SliderProps = {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
};

export function LabSlider({ label, value, display, min, max, step = 1, onChange }: SliderProps) {
  const id = useId();
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-slate-100">{label}</label>
        <span aria-hidden="true" className="rounded bg-slate-800 px-2 py-1 font-mono text-xs tabular-nums text-lime-200">
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        aria-valuetext={display}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        className="h-9 w-full cursor-pointer accent-lime-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300"
      />
    </div>
  );
}

type LabProps = {
  index: string;
  title: string;
  intro: string;
  controls: ReactNode;
  children: ReactNode;
  caption: ReactNode;
  reset: () => void;
};

export function Lab({ index, title, intro, controls, children, caption, reset }: LabProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="overflow-hidden rounded-3xl border border-slate-700 bg-slate-950 p-4 text-slate-100 sm:p-7">
      <div className="mb-5 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.19em] text-lime-200">Hands-on model · {index}</p>
        <h2 id={id} className="font-display text-2xl font-semibold sm:text-3xl">{title}</h2>
        <p className="max-w-prose text-sm leading-relaxed text-slate-300 sm:text-base">{intro}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_15rem]">
        <figure className="min-w-0 self-start rounded-2xl border border-slate-700 bg-slate-900 p-2 sm:p-3">
          {children}
          <figcaption className="px-2 pb-2 pt-1 text-sm leading-relaxed text-slate-300">{caption}</figcaption>
        </figure>
        <div className="space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-4">
          {controls}
          <button
            type="button"
            onClick={reset}
            className="min-h-11 rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-100 hover:border-lime-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300"
          >
            Reset model
          </button>
        </div>
      </div>
    </section>
  );
}
