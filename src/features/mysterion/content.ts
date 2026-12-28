export type EvidenceKind = "science" | "model" | "hypothesis" | "interpretation";

type Source = { label: string; url: string };

type Section = {
  kind: EvidenceKind;
  title: string;
  text: string;
  sources?: readonly Source[];
};

export type Topic = {
  slug: string;
  title: string;
  summary: string;
  question: string;
  sections: readonly Section[];
};

export const topics: readonly Topic[] = [
  {
    slug: "timelessness",
    title: "Timelessness",
    summary: "Follow the difference between what clocks measure and what we mean when we say that time flows.",
    question: "If clocks can disagree, what exactly is changing: the clocks, the paths they follow, or our description?",
    sections: [
      {
        kind: "science",
        title: "Clocks measure different elapsed times",
        text: "Two clocks can register different amounts of elapsed time. In a 2022 experiment, researchers measured a gravitational frequency shift across a millimeter-scale sample of strontium atoms. The result is consistent with general relativity. It does not show that time is unreal or that awareness produces it.",
        sources: [
          { label: "Bothwell et al. (2022), Nature: Gravitational redshift across an atomic sample", url: "https://www.nature.com/articles/s41586-021-04349-7" },
        ],
      },
      {
        kind: "model",
        title: "Proper time follows a path",
        text: "For motion at constant speed v in flat spacetime, a clock moving relative to an inertial observer records Δτ = Δt √(1 − v²/c²), where Δt is the coordinate time between events along the clock’s path. Proper time is what that clock measures. The formula is not a model of felt duration and does not assume someone is present to read the clock.",
      },
      {
        kind: "hypothesis",
        title: "Can order be recovered from relationships?",
        text: "In a simulated system, give a model only local records of which events influenced each other, with no shared timestamps. Test whether it reconstructs the known earlier-or-later order of related event pairs more accurately than a sequence-only baseline after records are shuffled and some are removed. If it cannot, that weakens this proposal for the simulated setting; even success would not show that physical time is emergent.",
      },
      {
        kind: "interpretation",
        title: "The flow of time as a way of making sense",
        text: "Mysterion reads timelessness as an invitation to pay attention to relations: what changes, what endures, and what becomes possible through an encounter. This is a philosophical reading of experience, not a claim that physics has settled what time ultimately is.",
      },
    ],
  },
  {
    slug: "eternal-now",
    title: "The Eternal Now",
    summary: "Explore the present as the meeting point of memory, attention, and possible next steps.",
    question: "What can hold memory and possibility together without pretending the future is already known?",
    sections: [
      {
        kind: "science",
        title: "Distant events do not share one observer-independent now",
        text: "In special relativity, observers in different inertial frames can disagree about whether two spacelike-separated events happen at the same time. They do not disagree about the order of events that can be linked by a causal signal. This distinction concerns how events are timed, not the spiritual meaning of being present.",
        sources: [
          { label: "Einstein (1905), On the Electrodynamics of Moving Bodies, §§1–2", url: "https://sites.pitt.edu/~jdnorton/teaching/Einstein_graduate/pdfs/Einstein_STR_1905_English_reset.pdf#page=2" },
          { label: "OpenStax, Relativity of Simultaneity", url: "https://openstax.org/books/university-physics-volume-3/pages/5-2-relativity-of-simultaneity" },
        ],
      },
      {
        kind: "model",
        title: "Green Now and White Now answer different questions",
        text: "Green Now measures how far apart the memory and possible-successor summaries are, using a shared scale. White Now marks zero discrepancy across the five symbolic channels. Neither condition supplies evidence about future events. An attractor would require a defined update rule and evidence that nearby states converge; this static comparison does not establish one.",
      },
      {
        kind: "hypothesis",
        title: "Does looking in both directions help?",
        text: "Compare history-only scoring with scoring that also considers declared successor constraints on the same held-out mock histories. Measure how often each ranks the known consistent candidate first, especially when records are missing. No improvement or poorer results would count against the proposed benefit.",
      },
      {
        kind: "interpretation",
        title: "A place to act",
        text: "For Mysterion, the Eternal Now names a practice: remember what brought us here, stay open to what might follow, and choose what to do while it is still ours to choose. It is not a hidden timestamp, a physical singularity, or evidence of knowledge from the future.",
      },
    ],
  },
  {
    slug: "living-spectrum",
    title: "The Living Spectrum",
    summary: "See how several kinds of discrepancy can be made visible without mistaking color for a measurement.",
    question: "What becomes easier to notice when one overall score is broken into several visible parts?",
    sections: [
      {
        kind: "science",
        title: "A measured light spectrum is not a symbolic palette",
        text: "Spectroscopy measures properties of light across wavelength or frequency. Atoms can emit or absorb light at characteristic wavelengths, and NIST catalogs these spectral lines. The colors in this lesson label mathematical channels. They are not spectral readings, emissions, or measurements of a living system.",
        sources: [
          { label: "NIST Atomic Spectra Database", url: "https://www.nist.gov/pml/atomic-spectra-database" },
        ],
      },
      {
        kind: "model",
        title: "A color per channel",
        text: "The original Mysterion channels are black for entropic discrepancy, red for retrodictive discrepancy, green for Biozoe ecological alignment error, blue for predictive discrepancy, and violet for quantum-edge uncertainty. Here their values are assigned on a 0-to-1 scale, not measured. The equal-weight root mean square R combines them; coherence is C = 1 − R. White signals R = 0 in this model, not a wavelength or physical singularity. The oscillator demonstration below answers a different question about physical resonance.",
      },
      {
        kind: "hypothesis",
        title: "Can a spectrum make a mismatch easier to locate?",
        text: "Give learners the same mock discrepancies as either a labeled spectrum or a numeric table. Compare identification accuracy, completion time, and results without color cues. If the spectrum has no advantage or increases errors, revise the display rather than treating the colors as intrinsically meaningful.",
      },
      {
        kind: "interpretation",
        title: "Green remembers the living world",
        text: "Green is a visual reminder that ecological care belongs in the conversation. The palette expresses a value: life should not disappear into one number. It does not assign monetary worth, measure stewardship, or demonstrate a wellness benefit.",
      },
    ],
  },
  {
    slug: "tree-of-emergence",
    title: "Tree of Emergence",
    summary: "Trace what a project inherits, what it grows, and what its outcomes return to its roots.",
    question: "Which outcomes replenish their roots, and which demand more than their roots can provide?",
    sections: [
      {
        kind: "science",
        title: "Real forest renewal depends on conditions",
        text: "A study of western U.S. low-elevation forests found lower postfire recruitment of ponderosa pine and Douglas-fir under unfavorable climatic conditions, high fire severity, and limited seed availability. Forest return is not assured. The Federation’s tree-and-torus image is not a botanical growth model.",
        sources: [
          { label: "Davis et al. (2019), PNAS: Climate thresholds for postfire tree regeneration", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6442553/" },
        ],
      },
      {
        kind: "model",
        title: "Branches diverge; two angles close the loop",
        text: "A tree graph can organize ancestry and offshoots. A ring torus models a different feature: two independent circular directions. For major radius R and tube radius r, with R > r, its coordinates are x = (R + r cos v) cos u, y = (R + r cos v) sin u, and z = r sin v. Each angle closes after a full turn. Combining a tree drawing and a torus makes a visual metaphor, not evidence of a force field or a universal natural law.",
      },
      {
        kind: "hypothesis",
        title: "Do visible return paths help people trace consequences?",
        text: "Present the same stewardship scenario with either a tree alone or a tree with explicitly labeled return paths. Ask learners where an outcome feeds into the next decision and compare correct answers. If return paths do not improve understanding, simplify or remove the overlay.",
      },
      {
        kind: "interpretation",
        title: "Roots, fruit, and seeds",
        text: "Roots stand for inheritance, branches for paths of possibility, fruit for what a choice produces, and seeds for what can be passed on. The return loop asks whether that inheritance comes back richer or poorer. That is a question of stewardship, not a promise that all systems renew themselves.",
      },
    ],
  },
  {
    slug: "proof-of-resurrection",
    title: "Proof-of-Resurrection",
    summary: "Ask what would make a renewed state recognizable, traceable, and independently checkable.",
    question: "When something returns after a break, what evidence connects the recovered state to its history?",
    sections: [
      {
        kind: "science",
        title: "What established verification can and cannot show",
        text: "There is no established scientific finding that validates this Federation proposal. In established computing practice, a secure hash can help check whether bytes match a trusted prior digest. It cannot by itself prove who authorized a change, whether the recovered system will run, or whether a network reached agreement.",
        sources: [
          { label: "NIST Secure Hash Standard", url: "https://csrc.nist.gov/pubs/fips/180-4/upd1/final" },
          { label: "NIST Contingency Planning Guide for Federal Information Systems", url: "https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final" },
        ],
      },
      {
        kind: "model",
        title: "Two checks in a toy eligibility model",
        text: "Define N anchors at 360° × k/N, for k = 0 through N − 1. Find δ, the smallest absolute angular difference to an anchor after wrapping each difference into [−180°, 180°]. With phase tolerance η and spectral RMS error R, a candidate is eligible only when δ ≤ η and R ≤ ε, where ε is the spectral limit. Eligibility is a toy-model result, not proof of safety, finality, agreement, or authorized recovery.",
      },
      {
        kind: "hypothesis",
        title: "Could two checks help flag inconsistent mock histories?",
        text: "In an offline comparison, mix synthetic histories that satisfy the declared rules with intentionally inconsistent examples. Compare the two-check model with a discrepancy-only baseline, measuring how often each accepts an inconsistent example and rejects a consistent one. If the second check does not reduce false acceptance without unacceptable false rejection, the proposed benefit is unsupported.",
      },
      {
        kind: "interpretation",
        title: "Renewal with memory",
        text: "Resurrection here is a metaphor for restoration that preserves a trace of what came before. This is educational research only. The page changes no consensus rule, validator authority, supply, wallet, or monetary policy.",
      },
    ],
  },
];
