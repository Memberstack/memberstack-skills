#!/usr/bin/env node
// Compiles every JavaScript and TypeScript example in the skills against the latest published
// Memberstack packages, so an example cannot use a method or a field that does not exist.
//
//   node scripts/check-examples.mjs
//
// - A `js` block is a fragment. It is wrapped in an async function where `memberstack` exists.
// - A `ts` or `tsx` block is a complete file, compiled as it is written.
//
// Works in .examples/ (git-ignored). Needs Node 18 or later and npm.

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_DIR = join(ROOT, 'plugin', 'skills');
const WORK_DIR = join(ROOT, '.examples');
const SRC_DIR = join(WORK_DIR, 'src');

const PACKAGES = ['@memberstack/dom', '@memberstack/server', 'next', 'react', 'react-dom', '@types/react', '@types/node', 'typescript@5'];

// Values the fragments use without declaring them.
const GIVEN = `
import type { MemberstackApi } from "@memberstack/dom";
declare global {
  const memberstack: MemberstackApi;
  const email: string;
  const password: string;
  const passwordlessToken: string;
  const setMember: (member: unknown) => void;
  interface Window {
    $memberstackDom: MemberstackApi; // set by the Memberstack script on Webflow and plain HTML
  }
  namespace NodeJS {
    interface ProcessEnv {
      MEMBERSTACK_SECRET_KEY: string;
    }
  }
}
`;

const TSCONFIG = {
  compilerOptions: {
    strict: true,
    noImplicitAny: false, // the fragments are JavaScript, so their parameters have no types
    noEmit: true,
    skipLibCheck: true,
    target: 'ES2022',
    module: 'ESNext',
    moduleResolution: 'Bundler',
    jsx: 'react-jsx',
    lib: ['ES2022', 'DOM', 'DOM.Iterable'],
    types: ['node', 'react'],
  },
  include: ['src'],
};

const markdownFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return markdownFiles(path);
    return name.endsWith('.md') ? [path] : [];
  });

// Imports have to stay at the top of a module, so they are moved out of the wrapper.
function wrap(code) {
  const imports = [];
  const body = code.replace(/^import .*$/gm, (line) => {
    imports.push(line);
    return '';
  });
  return `${imports.join(' ')} export async function example() {\n${body}\n}\n`;
}

rmSync(SRC_DIR, { recursive: true, force: true });
mkdirSync(SRC_DIR, { recursive: true });

const origins = new Map();
for (const file of markdownFiles(SKILLS_DIR)) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/^( *)```(js|ts|tsx)\n([\s\S]*?)^ *```/gm)) {
    const [, indent, language, block] = match;
    const code = block.replace(new RegExp(`^${indent}`, 'gm'), '');
    // The line of the block's first line of code. A fragment sits one line lower in its wrapper.
    const line = text.slice(0, match.index).split('\n').length + 1;
    const name = `example-${origins.size + 1}.${language === 'js' ? 'ts' : language}`;
    origins.set(name, { file: relative(ROOT, file), offset: language === 'js' ? line - 2 : line - 1 });
    writeFileSync(join(SRC_DIR, name), language === 'js' ? wrap(code) : code);
  }
}
if (origins.size === 0) {
  console.error('Found no examples. The pattern in scripts/check-examples.mjs no longer matches the skills.');
  process.exit(1);
}

writeFileSync(join(SRC_DIR, 'given.d.ts'), GIVEN);
writeFileSync(join(WORK_DIR, 'tsconfig.json'), JSON.stringify(TSCONFIG, null, 2));
writeFileSync(join(WORK_DIR, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
rmSync(join(WORK_DIR, 'package-lock.json'), { force: true }); // always the latest published versions
execFileSync('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts', '--loglevel=error', ...PACKAGES], { cwd: WORK_DIR, stdio: 'inherit' });

const { status, stdout } = spawnSync(join(WORK_DIR, 'node_modules', '.bin', 'tsc'), ['-p', '.', '--pretty', 'false'], { cwd: WORK_DIR, encoding: 'utf8' });
if (status !== 0) {
  // Point at the skill file, not at the extracted copy.
  console.error(
    stdout.replace(/^src\/(example-\d+\.tsx?)\((\d+),\d+\)/gm, (whole, name, line) => {
      const origin = origins.get(name);
      return origin ? `${origin.file}:${origin.offset + Number(line)}` : whole;
    }),
  );
  process.exit(1);
}
console.log(`OK: ${origins.size} examples compile against the published packages.`);
