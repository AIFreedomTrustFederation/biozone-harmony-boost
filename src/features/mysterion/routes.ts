export const MYSTERION_ROOT = "/mysterion";

export const MYSTERION_SLUGS = [
  "timelessness",
  "eternal-now",
  "living-spectrum",
  "tree-of-emergence",
  "proof-of-resurrection",
] as const;

export type MysterionSlug = (typeof MYSTERION_SLUGS)[number];

export const mysterionPath = (slug?: MysterionSlug) =>
  slug ? `${MYSTERION_ROOT}/${slug}` : MYSTERION_ROOT;

export const MYSTERION_PATHS = [
  MYSTERION_ROOT,
  ...MYSTERION_SLUGS.map(mysterionPath),
];
