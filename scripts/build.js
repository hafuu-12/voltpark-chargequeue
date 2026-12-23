import { rmSync, mkdirSync, cpSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const f of ["index.html", "style.css", "js"]) cpSync(f, "dist/" + f, { recursive: true });
console.log("Built dist/");
