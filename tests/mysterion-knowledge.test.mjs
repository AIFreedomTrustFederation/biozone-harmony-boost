import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { topics } from "../src/features/mysterion/content.ts";
import { MYSTERION_PATHS, MYSTERION_SLUGS, mysterionPath } from "../src/features/mysterion/routes.ts";
import { mysterionStaticRoutes } from "../src/features/mysterion/static-routes.ts";

test("all public paths map one-to-one to the ordered curriculum", () => {
  assert.deepEqual(topics.map(({ slug }) => slug), MYSTERION_SLUGS);
  assert.equal(new Set(MYSTERION_PATHS).size, 6);
  assert.deepEqual(MYSTERION_PATHS, [mysterionPath(), ...topics.map(({ slug }) => mysterionPath(slug))]);
});

test("every topic separates evidence, models, hypotheses, and interpretation", () => {
  for (const topic of topics) {
    assert.ok(topic.question.trim(), topic.slug);
    assert.deepEqual(topic.sections.map(({ kind }) => kind), ["science", "model", "hypothesis", "interpretation"], topic.slug);
    assert.ok(topic.sections[0].sources?.length, topic.slug);
    for (const section of topic.sections) {
      assert.ok(section.title.trim() && section.text.trim(), topic.slug);
      for (const { url } of section.sources ?? []) assert.equal(new URL(url).protocol, "https:");
    }
  }
});

test("build hook writes base-aware SPA shells only for Mysterion paths", async () => {
  const dir = await mkdtemp(join(tmpdir(), "mysterion-shells-"));
  try {
    const shell = '<script type="module" src="/biozone-harmony-boost/assets/index.js"></script>';
    await writeFile(join(dir, "index.html"), shell);
    await mkdir(join(dir, "wallet"));
    await writeFile(join(dir, "wallet", "index.html"), "existing wallet route");
    const hook = mysterionStaticRoutes().writeBundle;
    await hook({ dir });
    for (const route of MYSTERION_PATHS) {
      assert.equal(await readFile(join(dir, route.slice(1), "index.html"), "utf8"), shell);
    }
    assert.equal(await readFile(join(dir, "wallet", "index.html"), "utf8"), "existing wallet route");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
