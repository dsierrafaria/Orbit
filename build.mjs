import { copyFileSync, mkdirSync } from 'node:fs';
const groups = {
  '': ['index.html', 'orbit.css', 'orbit.js', 'orbit-reveal.js'],
  fonts: ['InterVariable.woff2', 'OFL.txt'],
  images: ['address-chatgpt.png', 'address-orbit.png', 'address-perplexity.png', 'address-youtube.png', 'orbit-ai-panel.png', 'orbit-icon.webp']
};
for (const [folder, files] of Object.entries(groups)) {
  const base = folder ? 'dist/' + folder : 'dist';
  mkdirSync(base, { recursive: true });
  for (const file of files) copyFileSync(file, base + '/' + file);
}

import { existsSync } from "node:fs";
mkdirSync("dist/updates/beta", { recursive: true });
for (const name of ["Orbit-Beta-A.dmg", "Orbit-Beta-B.dmg", "appcast.xml"]) {
  if (existsSync(name)) copyFileSync(name, "dist/updates/beta/" + name);
}

if (existsSync("appcast-production.xml") && existsSync("Orbit-1.0.14.dmg")) {
  mkdirSync("dist/updates", { recursive: true });
  copyFileSync("appcast-production.xml", "dist/updates/appcast.xml");
  copyFileSync("Orbit-1.0.14.dmg", "dist/updates/Orbit-1.0.14.dmg");
  copyFileSync("Orbit-1.0.15.dmg", "dist/updates/Orbit-1.0.15.dmg");
  copyFileSync("Orbit-1.0.16.dmg", "dist/updates/Orbit-1.0.16.dmg");
}
