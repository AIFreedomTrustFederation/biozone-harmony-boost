import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Sprout } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { topics } from "@/features/mysterion/content";
import { mysterionPath, MYSTERION_SLUGS } from "@/features/mysterion/routes";
import { SpectralResonance, ToroidalGeometry } from "@/features/mysterion/visuals";
import { RelationalKnowledge } from "@/features/mysterion/visuals/RelationalKnowledge";
import NotFound from "./NotFound";
import bibliographyUrl from "../../docs/mysterion-bibliography-v1.md?url";

const evidence = {
  science: { label: "Established scientific findings", style: "bg-emerald-100 text-emerald-950" },
  model: { label: "Mathematical model", style: "bg-sky-100 text-sky-950" },
  hypothesis: { label: "Original research hypothesis", style: "bg-amber-100 text-amber-950" },
  interpretation: { label: "Philosophical interpretation", style: "bg-violet-100 text-violet-950" },
} as const;

const orderedTopics = MYSTERION_SLUGS.flatMap((slug) => {
  const topic = topics.find((entry) => entry.slug === slug);
  return topic ? [{ ...topic, slug }] : [];
});
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest-700";

function TopicLinks({ current }: { current?: string }) {
  return (
    <nav aria-label="Mysterion reading paths" className="min-w-0">
      <ul className="grid gap-3 sm:grid-cols-2">
        {orderedTopics.map((topic) => (
          <li key={topic.slug}>
            <Link
              to={mysterionPath(topic.slug)}
              aria-current={current === topic.slug ? "page" : undefined}
              className={`group flex h-full items-start justify-between gap-3 rounded-xl border p-4 hover:border-forest-600 aria-[current=page]:border-forest-600 aria-[current=page]:bg-forest-50 ${focus}`}
            >
              <span>
                <span className="block font-semibold text-forest-900">{topic.title}</span>
                {!current && <span className="mt-1 block text-sm leading-relaxed text-slate-700">{topic.summary}</span>}
              </span>
              <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-forest-700" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Mysterion() {
  const { topic: slug } = useParams();
  const topic = orderedTopics.find((entry) => entry.slug === slug);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousSlug = useRef(slug);
  const title = topic?.title ?? "Mysterion: Living Knowledge";

  useEffect(() => {
    if (slug && !topic) return;
    const oldTitle = document.title;
    document.title = `${title} | Biozoe Circleunchain`;
    if (previousSlug.current !== slug) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    previousSlug.current = slug;
    return () => { document.title = oldTitle; };
  }, [slug, title, topic]);

  if (slug && !topic) return <NotFound />;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <a href="#mysterion-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-white focus:p-3 focus:text-forest-900">
        Skip to Living Knowledge
      </a>
      <Navbar />
      <main id="mysterion-main" tabIndex={-1}>
        <header className="border-b border-forest-100 bg-gradient-to-br from-forest-900 via-forest-800 to-slate-900 text-white">
          <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
            {topic ? (
              <Link to={mysterionPath()} className="mb-5 inline-flex min-h-10 items-center gap-2 rounded text-sm font-medium text-emerald-100 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <ArrowLeft className="size-4" aria-hidden="true" /> All Living Knowledge
              </Link>
            ) : (
              <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold tracking-widest text-emerald-200">
                <Sprout className="size-5" aria-hidden="true" /> BIOZOE · MYSTERION
              </p>
            )}
            <h1 ref={heading} tabIndex={-1} className="max-w-3xl font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-emerald-50 sm:text-lg">
              {topic?.summary ?? "Explore how we measure time, model cycles, and think about renewal. Follow the evidence where it leads and give the deeper questions room to breathe."}
            </p>
          </div>
        </header>
        <div className="mx-auto max-w-5xl space-y-9 px-5 py-10 sm:px-8">
          {topic ? (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {topic.sections.map((section) => (
                  <section key={section.kind} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <p className={`mb-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${evidence[section.kind].style}`}>
                      {evidence[section.kind].label}
                    </p>
                    <h2 className="text-xl font-semibold text-forest-900">{section.title}</h2>
                    <p className="mt-2 leading-7 text-slate-700">{section.text}</p>
                    {!!section.sources?.length && (
                      <ul aria-label="Sources" className="mt-4 space-y-2">
                        {section.sources.map((source) => (
                          <li key={source.url}>
                            <a href={source.url} className={`inline-flex items-start gap-2 rounded text-sm font-medium leading-5 text-forest-800 underline decoration-forest-500 underline-offset-4 ${focus}`}>
                              <ExternalLink className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {source.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
              {topic.slug === "eternal-now" && <RelationalKnowledge />}
              {topic.slug === "living-spectrum" && <SpectralResonance />}
              {["living-spectrum", "tree-of-emergence", "proof-of-resurrection"].includes(topic.slug) && (
                <Link to={mysterionPath("eternal-now")} className={`inline-flex min-h-11 items-center gap-2 rounded-md bg-forest-800 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-900 ${focus}`}>
                  Try the connected Eternal Now model <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              )}
              {topic.slug === "tree-of-emergence" && <ToroidalGeometry />}
              <aside aria-labelledby="mysterion-reflection" className="rounded-2xl border border-forest-200 bg-forest-50 p-5 sm:p-7">
                <h2 id="mysterion-reflection" className="flex items-center gap-2 text-lg font-semibold text-forest-900">
                  <BookOpen className="size-5" aria-hidden="true" /> A question to sit with
                </h2>
                <p className="mt-2 leading-7 text-slate-800">{topic.question}</p>
              </aside>
              <TopicLinks current={topic.slug} />
            </>
          ) : (
            <>
              <section aria-labelledby="how-to-read">
                <h2 id="how-to-read" className="font-display text-2xl font-semibold text-forest-900">Four ways to read each page</h2>
                <p className="mt-2 max-w-3xl leading-7 text-slate-700">
                  A finding has observational support. A model tells you what follows from its assumptions. A hypothesis is a question we could test and be wrong about. An interpretation asks what the idea might mean.
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {Object.values(evidence).map(({ label, style }) => (
                    <li key={label} className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>{label}</li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="reading-paths">
                <h2 id="reading-paths" className="mb-4 font-display text-2xl font-semibold text-forest-900">Choose a reading path</h2>
                <TopicLinks />
              </section>
            </>
          )}
          {(!topic || topic.slug === "timelessness" || topic.slug === "eternal-now") && (
            <section aria-labelledby="mysterion-provenance" className="rounded-2xl border border-slate-200 p-5 sm:p-6">
              <h2 id="mysterion-provenance" className="font-display text-xl font-semibold text-forest-900">Research roots and reading</h2>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                This curriculum draws on the Federation’s Mysterion working manuscript <cite>Timelessness: The Emergent and Relational Nature of Time</cite> and related Eternal Now research. The manuscript is a research draft, not a peer-reviewed source. The public sources below give context; they do not validate the Federation’s hypotheses.
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-forest-800 underline underline-offset-4">
                <li><a href="https://aifreedomtrust.com/tree/" className={focus}>Federation Tree of Emergence</a></li>
                <li><a href="https://lamport.azurewebsites.net/pubs/time-clocks.pdf" className={focus}>Lamport on causal ordering</a></li>
                <li><a href="https://arxiv.org/abs/quant-ph/9609002" className={focus}>Rovelli on relational quantum mechanics</a></li>
                <li><a href={bibliographyUrl} download="mysterion-bibliography-v1.md" className={focus}>Download versioned source notes</a></li>
              </ul>
            </section>
          )}
          <p className="border-t border-slate-200 pt-5 text-sm leading-6 text-slate-700">
            Living Knowledge is an educational space of the AI Freedom Trust Federation. It does not operate a wallet, issue tokens, change monetary policy, or confer validator authority.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
