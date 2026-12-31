// Client build script using Bun.build + @tailwindcss/cli (Tailwind v4).
// Produces client/dist/ with hashed JS chunks, compiled CSS, self-hosted
// fonts, and bundled image assets. Zero external/Google font requests.

import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";

const CLIENT_DIR = import.meta.dir;
const ROOT_DIR = path.resolve(CLIENT_DIR, "..");
const DIST_DIR = path.join(CLIENT_DIR, "dist");
const SRC_DIR = path.join(CLIENT_DIR, "src");

const ASSETS_DIR = path.join(DIST_DIR, "assets");

fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(ASSETS_DIR, "fonts"), { recursive: true });

// 1. Compile Tailwind v4 stylesheet and content-hash its filename so
// immutable CDN / browser caching on /assets/(.*) never serves stale CSS.
const twCli = path.join(ROOT_DIR, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
const cssTmpOut = path.join(ASSETS_DIR, "theme.raw.css");
const twProc = Bun.spawnSync(
  [process.execPath, twCli, "-i", path.join(SRC_DIR, "theme.css"), "-o", cssTmpOut, "--minify"],
  { cwd: ROOT_DIR, stdout: "inherit", stderr: "inherit" },
);
if (twProc.exitCode !== 0) {
  throw new Error(`Tailwind build failed with code ${twProc.exitCode}`);
}
const cssBytes = fs.readFileSync(cssTmpOut);
const cssHash = crypto.createHash("sha256").update(cssBytes).digest("hex").slice(0, 8);
const cssFileName = `theme-${cssHash}.css`;
fs.renameSync(cssTmpOut, path.join(ASSETS_DIR, cssFileName));

// 2. Copy self-hosted woff2 fonts alongside theme.css (./assets/fonts/* -> dist/assets/assets/fonts/*)
const fontsSrc = path.join(SRC_DIR, "assets", "fonts");
const fontsDest = path.join(ASSETS_DIR, "assets", "fonts");
fs.mkdirSync(fontsDest, { recursive: true });
for (const file of fs.readdirSync(fontsSrc)) {
  fs.copyFileSync(path.join(fontsSrc, file), path.join(fontsDest, file));
}

// 2b. Copy existing bespoke hero visual as stable OG social image (/assets/og-unierax.webp)
fs.copyFileSync(
  path.join(SRC_DIR, "assets", "hero.webp"),
  path.join(ASSETS_DIR, "og-unierax.webp"),
);

// 3. Bundle React + TypeScript client directly into dist/assets with publicPath "/assets/"
// so Bun 1.3.x and 1.4.x always emit "/assets/<chunk>.js" and "/assets/<asset>" identically.
const result = await Bun.build({
  entrypoints: [path.join(SRC_DIR, "main.tsx")],
  outdir: ASSETS_DIR,
  target: "browser",
  splitting: true,
  minify: true,
  sourcemap: "none",
  publicPath: "/assets/",
  naming: {
    entry: "[name]-[hash].[ext]",
    chunk: "[name]-[hash].[ext]",
    asset: "[name]-[hash].[ext]",
  },
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  plugins: [
    {
      name: "ignore-theme-css",
      setup(build) {
        build.onLoad({ filter: /theme\.css$/ }, () => ({
          contents: "",
          loader: "js",
        }));
      },
    },
    {
      name: "resolve-qsafe-deps",
      setup(build) {
        const qsafeRoot = path.resolve(ROOT_DIR, "..", "q-safe");
        build.onResolve(
          { filter: /^(react|react-dom|react\/jsx-runtime|react\/jsx-dev-runtime|three)$/ },
          (args) => {
            if (args.importer.startsWith(qsafeRoot)) {
              if (args.path === "three") {
                return {
                  path: path.join(ROOT_DIR, "node_modules", "three", "build", "three.module.js"),
                };
              }
              return { path: Bun.resolveSync(args.path, ROOT_DIR) };
            }
            return undefined;
          },
        );
      },
    },
  ],
});

if (!result.success) {
  for (const log of result.logs) {
    console.error(log);
  }
  throw new Error("Client Bun.build failed");
}

const entryOut = result.outputs.find((o) => o.kind === "entry-point");
if (!entryOut) {
  throw new Error("No entry-point output produced");
}
const entryRel = "/" + path.relative(DIST_DIR, entryOut.path).replace(/\\/g, "/");

// Defensive post-build pass: ensure no split chunk/dynamic import in Bun 1.3.x lost its "/assets/" prefix.
const emittedFiles = new Set(fs.readdirSync(ASSETS_DIR));
for (const out of result.outputs) {
  if (!out.path.endsWith(".js")) continue;
  const code = fs.readFileSync(out.path, "utf8");
  const fixed = code.replace(
    /((?:from|import\s*\(|import)\s*["'])\/(?!assets\/)([^/"']+\.(?:js|webp|jpg|png|svg))(["'])/g,
    (m, pre, file, post) => (emittedFiles.has(file) ? `${pre}/assets/${file}${post}` : m),
  );
  if (fixed !== code) {
    fs.writeFileSync(out.path, fixed, "utf8");
  }
}

const preloadFonts = [
  `/assets/assets/fonts/latin-Yq6W-LOTXCb04q32xlpwu8Zf.woff2`,
  `/assets/assets/fonts/latin-LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2`,
]
  .map((href) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${href}" />`)
  .join("\n    ");

// 4. Emit favicon.svg, sitemap.xml, and robots.txt from the single SITE_BASE_URL source in src/seo.ts
const seoSource = fs.readFileSync(path.join(SRC_DIR, "seo.ts"), "utf8");
const baseUrlMatch = seoSource.match(/export\s+const\s+SITE_BASE_URL\s*=\s*["']([^"']+)["']/);
if (!baseUrlMatch) {
  throw new Error("Could not locate SITE_BASE_URL in src/seo.ts");
}
const SITE_BASE_URL = baseUrlMatch[1].replace(/\/+$/, "");

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
  <path d="M24 2.5 L41 8.5 V24 C41 34.5 33.8 41.8 24 45.5 C14.2 41.8 7 34.5 7 24 V8.5 Z" fill="#080a0f" stroke="#d4af37" stroke-width="2"/>
  <path d="M15 13 L33 35 L27.8 35 L15 19.4 Z" fill="#f3d678"/>
  <path d="M33 13 L15 35 L20.2 35 L33 19.4 Z" fill="#d4af37"/>
  <circle cx="24" cy="24" r="3.4" fill="#00d9ff"/>
</svg>`;
fs.writeFileSync(path.join(DIST_DIR, "favicon.svg"), faviconSvg, "utf8");

const indexablePaths = [
  "/",
  "/products",
  "/products/business-os",
  "/products/creator-engine",
  "/products/onecity",
  "/products/aura-safe",
  "/products/trade-os",
  "/products/trust-shield",
  "/qsafe",
  "/services",
  "/careers",
  "/solutions",
  "/pricing",
  "/about",
  "/developers",
  "/strategy",
  "/brain",
  "/team",
  "/resources",
  "/downloads",
  "/hub",
  "/contact",
  "/privacy",
  "/terms",
  "/disclosure",
  "/accessibility",
  "/contribution",
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexablePaths
  .map(
    (p) => `  <url>
    <loc>${SITE_BASE_URL}${p === "/" ? "" : p}</loc>
    <changefreq>weekly</changefreq>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), sitemapXml, "utf8");

const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /bots
Disallow: /researcher
Disallow: /research

Sitemap: ${SITE_BASE_URL}/sitemap.xml
`;
fs.writeFileSync(path.join(DIST_DIR, "robots.txt"), robotsTxt, "utf8");

// 5. Emit dist/index.html
const htmlRaw = fs.readFileSync(path.join(CLIENT_DIR, "index.html"), "utf8");
const htmlBuilt = htmlRaw
  .replace(
    `<script src="./src/main.tsx" type="module"></script>`,
    `${preloadFonts}\n    <link rel="stylesheet" href="/assets/${cssFileName}" />\n    <script src="${entryRel}" type="module"></script>`,
  );

fs.writeFileSync(path.join(DIST_DIR, "index.html"), htmlBuilt, "utf8");
console.log(`Built client -> ${DIST_DIR} (entry: ${entryRel}, files: ${result.outputs.length})`);
