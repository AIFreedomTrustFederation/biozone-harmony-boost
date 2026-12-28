import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");

test("a new worker seeds its build-labelled shell from fresh HTTP responses", async () => {
  const handlers = {};
  const addAllCalls = [];
  const cache = { addAll: async (requests) => addAllCalls.push(requests) };
  vm.runInNewContext(source, {
    URL, Request, caches: { open: async () => cache },
    self: { registration: { scope: "https://biozoe.example/" },
      addEventListener: (name, callback) => { handlers[name] = callback; } },
  });
  let installed;
  handlers.install({ waitUntil: (promise) => { installed = promise; } });
  await installed;
  assert.equal(addAllCalls.length, 1);
  assert.equal(addAllCalls[0].length, 6);
  assert.equal(addAllCalls[0][0].url, "https://biozoe.example/");
  for (const request of addAllCalls[0]) {
    assert.equal(request.cache, "reload", "must not seed new cache from stale HTTP cache");
    assert.equal(new URL(request.url).origin, "https://biozoe.example");
  }
});

test("navigation requests refresh HTTP cache, then fall back to the worker shell offline", async () => {
  const root = "https://biozoe.example/";
  let online = true;
  const calls = [];
  const cached = new Response("cached shell");
  const cache = { put: async () => {}, match: async (url) => url === root ? cached : undefined };
  const sandbox = {
    URL, Request, Response, caches: { open: async () => cache },
    self: { registration: { scope: root }, addEventListener: () => {} },
    fetch: async (request, options) => {
      calls.push(options);
      if (!online) throw new Error("offline");
      return new Response("current shell");
    }
  };
  vm.runInNewContext(source, sandbox);
  const request = new Request(root + "mysterion/");
  assert.equal(await (await sandbox.pageFromNetworkFirst(request)).text(), "current shell");
  assert.equal(calls[0].cache, "reload");
  online = false;
  assert.equal(await (await sandbox.pageFromNetworkFirst(request)).text(), "cached shell");
});
