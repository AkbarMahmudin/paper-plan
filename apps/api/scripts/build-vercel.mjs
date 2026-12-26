// Bundles the compiled API into a single ESM file and writes it in the Vercel
// Build Output API format (.vercel/output). Run after `nest build`.
//
// Why a bundle: Nest 12 packages are ESM-only, while several Nest ecosystem
// packages (for example @nestjs/throttler) are CommonJS and load them with
// require(). Vercel's Node runtime rejects that (ERR_REQUIRE_ESM). Inlining all
// dependencies removes every runtime require() into node_modules.
import { build } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.join(root, '.vercel', 'output');
const funcDir = path.join(outputDir, 'functions', 'api-handler.func');

// @thallesp/nestjs-better-auth loads `express` and `qs` at runtime through
// createRequire(), which esbuild cannot follow, so they would be missing from
// the bundle. Rewrite those loads to static imports so they are bundled.
const bundleBetterAuthRequires = {
  name: 'bundle-better-auth-requires',
  setup(build) {
    build.onLoad(
      { filter: /[\\/]@thallesp[\\/]nestjs-better-auth[\\/]dist[\\/]index\.mjs$/ },
      async ({ path: file }) => {
        const source = await readFile(file, 'utf8');
        const pattern = /createRequire\(import\.meta\.url\)/g;
        const count = source.match(pattern)?.length ?? 0;
        if (count !== 2) {
          throw new Error(
            `Expected 2 createRequire(import.meta.url) calls in ${file}, found ${count}. ` +
              'The package changed; update scripts/build-vercel.mjs.',
          );
        }
        const prelude = [
          "import __bundledExpress from 'express';",
          "import __bundledQs from 'qs';",
          'const __bundledModules = { express: __bundledExpress, qs: __bundledQs };',
          'const __bundledRequire = (name) => {',
          '  if (name in __bundledModules) return __bundledModules[name];',
          "  throw new Error('Module not bundled: ' + name);",
          '};',
        ].join('\n');
        return {
          contents: `${prelude}\n${source.replace(pattern, '__bundledRequire')}`,
          loader: 'js',
          resolveDir: path.dirname(file),
        };
      },
    );
  },
};

await rm(outputDir, { recursive: true, force: true });
await mkdir(funcDir, { recursive: true });

await build({
  entryPoints: [path.join(root, 'dist', 'src', 'vercel.js')],
  outfile: path.join(funcDir, 'index.mjs'),
  bundle: true,
  plugins: [bundleBetterAuthRequires],
  platform: 'node',
  format: 'esm',
  target: 'node22',
  sourcemap: false,
  logLevel: 'info',
  // Optional peer packages that Nest loads only when a feature uses them, and
  // the optional native driver of pg.
  external: [
    'pg-native',
    '@nestjs/microservices',
    '@nestjs/websockets',
    '@nestjs/platform-socket.io',
    '@nestjs/platform-fastify',
    'class-validator',
    'class-transformer',
    'cache-manager',
    '@nestjs/graphql',
    'graphql',
    'fastify',
    '@fastify/cors',
  ],
  // Bundled CommonJS packages expect require/__dirname/__filename.
  banner: {
    js: [
      "import { createRequire as __createRequire } from 'node:module';",
      "import { fileURLToPath as __fileURLToPath } from 'node:url';",
      "import { dirname as __dirname_of } from 'node:path';",
      'const require = __createRequire(import.meta.url);',
      'const __filename = __fileURLToPath(import.meta.url);',
      'const __dirname = __dirname_of(__filename);',
    ].join('\n'),
  },
});

// mailers.module.ts resolves ./templates relative to the bundle file.
await cp(path.join(root, 'src', 'infra', 'mailers', 'templates'), path.join(funcDir, 'templates'), {
  recursive: true,
});

await writeFile(
  path.join(funcDir, '.vc-config.json'),
  JSON.stringify(
    {
      runtime: 'nodejs22.x',
      handler: 'index.mjs',
      launcherType: 'Nodejs',
      shouldAddHelpers: false,
      supportsResponseStreaming: true,
    },
    null,
    2,
  ),
);

await writeFile(
  path.join(outputDir, 'config.json'),
  JSON.stringify({ version: 3, routes: [{ src: '/(.*)', dest: '/api-handler' }] }, null, 2),
);

console.log(`Vercel output written to ${path.relative(process.cwd(), outputDir)}`);
