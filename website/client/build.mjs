// Client build script using Bun.build + @tailwindcss/cli (Tailwind v4).
// Produces client/dist/ with hashed JS chunks, compiled CSS, self-hosted
// fonts, and bundled image assets. Zero external/Google font requests.

import * as fs from "node:fs";
import * as path from "node:path";

const CLIENT_DIR = import.meta.dir;
const ROOT_DIR = path.resolve(CLIENT_DIR, "..");
const DIST_DIR = path.join(CLIENT_DIR, "dist");
const SRC_DIR = path.join(CLIENT_DIR, "src");

fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST_DIR, "assets", "fonts"), { recursive: true });

// 1. Compile Tailwind v4 stylesheet (theme.css)
const twCli = path.join(ROOT_DIR, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
const cssOut = path.join(DIST_DIR, "assets", "theme.css");
const twProc = Bun.spawnSync(
  [process.execPath, twCli, "-i", path.join(SRC_DIR, "theme.css"), "-o", cssOut, "--minify"],
  { cwd: ROOT_DIR, stdout: "inherit", stderr: "inherit" },
);
if (twProc.exitCode !== 0) {
  throw new Error(`Tailwind build failed with code ${twProc.exitCode}`);
}

// 2. Copy self-hosted woff2 fonts alongside theme.css (./assets/fonts/* -> dist/assets/assets/fonts/*)
const fontsSrc = path.join(SRC_DIR, "assets", "fonts");
const fontsDest = path.join(DIST_DIR, "assets", "assets", "fonts");
fs.mkdirSync(fontsDest, { recursive: true });
for (const file of fs.readdirSync(fontsSrc)) {
  fs.copyFileSync(path.join(fontsSrc, file), path.join(fontsDest, file));
}

// 3. Bundle React + TypeScript client (skipping CSS in JS since Tailwind CLI emits theme.css)
const result = await Bun.build({
  entrypoints: [path.join(SRC_DIR, "main.tsx")],
  outdir: DIST_DIR,
  target: "browser",
  splitting: true,
  minify: true,
  sourcemap: "none",
  publicPath: "/",
  naming: {
    entry: "assets/[name]-[hash].[ext]",
    chunk: "assets/[name]-[hash].[ext]",
    asset: "assets/[name]-[hash].[ext]",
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
        build.onResolve({ filter: /^(react|react\/jsx-runtime|react\/jsx-dev-runtime|three)$/ }, (args) => {
          if (args.importer.startsWith(qsafeRoot)) {
            return { path: Bun.resolveSync(args.path, ROOT_DIR) };
          }
          return undefined;
        });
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

const preloadFonts = [
  `/assets/assets/fonts/latin-Yq6W-LOTXCb04q32xlpwu8Zf.woff2`,
  `/assets/assets/fonts/latin-LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2`,
]
  .map((href) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${href}" />`)
  .join("\n    ");

// 4. Emit dist/index.html
const htmlRaw = fs.readFileSync(path.join(CLIENT_DIR, "index.html"), "utf8");
const htmlBuilt = htmlRaw
  .replace(
    `<script src="./src/main.tsx" type="module"></script>`,
    `${preloadFonts}\n    <link rel="stylesheet" href="/assets/theme.css" />\n    <script src="${entryRel}" type="module"></script>`,
  );

fs.writeFileSync(path.join(DIST_DIR, "index.html"), htmlBuilt, "utf8");
console.log(`Built client -> ${DIST_DIR} (entry: ${entryRel}, files: ${result.outputs.length})`);
