// Build ke baad homepage ka HTML dist/index.html me daal deta hai,
// taaki browser JavaScript ka wait kiye bina content turant dikha sake.
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const indexPath = resolve(root, "dist/index.html");
const serverEntry = resolve(root, "dist-ssr/entry-server.js");

const { render } = await import(pathToFileURL(serverEntry).href);
const appHtml = render("/");

const template = readFileSync(indexPath, "utf-8");
if (!template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html me <div id="root"></div> nahi mila');
}
// Homepage ("/") par prerendered HTML turant dikhe.
// Baaki URLs (/blog/..., /thank-you) par ye HTML turant hata do (paint se pehle),
// taaki wahan homepage ki jhalak na dikhe aur page pehle jaisa render ho.
let html = template.replace(
  '<div id="root"></div>',
  `<div id="root">${appHtml}</div>\n    <script>if (location.pathname !== "/") document.getElementById("root").innerHTML = "";</script>`
);

// App ki JS file turant download ho (modulepreload), lekin chale pehle paint ke BAAD.
// Isse prerendered content bina ruke dikh jata hai, phir page interactive hota hai.
const scriptRe = /<script type="module" crossorigin src="(\/assets\/index-[^"]+\.js)"><\/script>/;
const match = html.match(scriptRe);
if (!match) throw new Error("Main script tag nahi mila");
const src = match[1];
html = html.replace(
  scriptRe,
  `<link rel="modulepreload" crossorigin href="${src}">\n    <script type="module">
      const start = () => import("${src}");
      if (document.visibilityState === "hidden") start();
      else requestAnimationFrame(() => setTimeout(start, 0));
    </script>`
);

writeFileSync(indexPath, html);
rmSync(resolve(root, "dist-ssr"), { recursive: true, force: true });
console.log(`Prerendered homepage: ${(appHtml.length / 1024).toFixed(1)} KB HTML`);
