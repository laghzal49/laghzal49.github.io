import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import projectRoutes from "./routes/projects.js";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pages = new Map([
  ["/", "index.html"], ["/index", "index.html"], ["/index.html", "index.html"],
  ["/about", "about.html"], ["/about.html", "about.html"],
  ["/projects", "projects.html"], ["/projects.html", "projects.html"],
  ["/contact", "contact.html"], ["/contact.html", "contact.html"],
  ["/style.css", "style.css"], ["/script.js", "script.js"],
]);

const app = express();

app.use("/api/projects", projectRoutes);
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Do not serve the repository root: private runtime files and backend code
// are not part of the public site.
for (const [route, file] of pages) {
  app.get(route, (_req, res) => {
    res.set("Cache-Control", "no-store");
    res.sendFile(path.join(site, file));
  });
}

export default app;
