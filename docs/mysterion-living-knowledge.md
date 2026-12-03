# Mysterion: Living Knowledge

This change adds the Biozoe research and education library at `/mysterion`, with separate pages for Timelessness, The Eternal Now, The Living Spectrum, Tree of Emergence, and Proof-of-Resurrection. It is a local, read-only curriculum, not an AI service, scientific instrument, or economic protocol.

- **Evidence and provenance:** Each lesson identifies established findings, mathematical models, original hypotheses, and philosophical interpretations. Scientific evidence links to public sources. The proposed comparisons describe what outcomes would count against them. Keep categories explicit when editing `src/features/mysterion/content.ts`.
- **Visualizations:** Living Spectrum includes a driven, damped oscillator response. Tree of Emergence includes a parametrically generated torus. Each uses keyboard-operable controls, labeled numerical values, and no automatic motion or audio. Diagram colors do not claim optical, biological, or monetary measurements.
- **Routes and discovery:** The existing React Router basename is retained. The home page, desktop Ecosystem menu, mobile header, and footer add links without removing existing destinations. The Vite build hook emits a directory index for each new route, using the same base-aware app shell as the existing app. The GitHub Pages workflow and its existing route handling are unchanged.
- **Authority:** No changes to monetary policy, wallets, keys, custody, token issuance, validators, consensus, API contracts, workflow permissions, production infrastructure, or publishing.
- **Upstream sync:** The economy repository's [manual frontend sync](https://github.com/AIFreedomTrustFederation/Aether_Coin_biozonecurrency/blob/f7076b842a7326ae5da381bcb10967eafde355f8/.github/workflows/frontend-sync.yml) can replace Biozoe root build configuration and copy upstream frontend assets. It does not copy Biozoe's `src/`. Preserve the one-line Vite plugin registration during a future reviewed sync; verify all six static route shells and rerun Biozoe QA against the resulting exact commit. No sync was requested or run here.

## Verify locally

```sh
npm ci --no-audit
npm run lint
npm run typecheck
npm test
GITHUB_PAGES=true npm run build
npm run preview -- --host 127.0.0.1
```

With the Pages build, start at `/biozone-harmony-boost/`, then open Living Knowledge. Verify that each lesson opens using its own URL on reload, both model controls work with the keyboard, and unrelated existing links still work. For a root-hosted preview, build without `GITHUB_PAGES=true` and open `/mysterion`. GitHub Actions Local QA exercises lint, typecheck, tests, and the Pages build on pull requests; a pull request does not run the current Pages deployment workflow.
