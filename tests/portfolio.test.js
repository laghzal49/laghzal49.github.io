import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import app from "../backend/app.js";

let server;
let base;
before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((resolve, reject) => {
  server.close((error) => error ? reject(error) : resolve());
}));

test("site pages and assets are served", async () => {
  for (const path of ["/", "/about", "/projects.html", "/contact.html", "/style.css", "/script.js"]) {
    assert.equal((await fetch(base + path)).status, 200, path);
  }
});
test("health and projects API still respond", async () => {
  const health = await (await fetch(base + "/api/health")).json();
  assert.equal(health.status, "ok");
  assert.equal((await fetch(base + "/api/projects")).status, 200);
});
test("backend and unrelated repository files are not published", async () => {
  for (const path of ["/backend/server.js", "/.env.example", "/package.json", "/unknown"]) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
});
test("contact uses direct email without serving or collecting messages", async () => {
  const html = await (await fetch(base + "/contact.html")).text();
  assert.match(html, /mailto:laghzaltarik0@gmail\.com/);
  assert.doesNotMatch(html, /id="contact-form"/);
  assert.equal((await fetch(base + "/api/contact/messages")).status, 404);
  assert.equal((await fetch(base + "/api/contact", {method: "POST"})).status, 404);
});
