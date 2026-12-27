# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`ngx-xcorr` is a published Angular 22 library (not an app) that provides FFT-based cross-correlation of two signals as an injectable service.

## Commands

```bash
npm run build           # APF build, output in dist/ngx-xcorr
npm run lint            # ESLint
npm test                # Vitest (jsdom), single run
npm test -- --include='**/to-buffer.spec.ts'   # one spec file
npm test -- --filter='round-trip'              # tests whose name matches
npm run build:publish   # builds AND publishes to npm
```

## Architecture

`CsXCorrService.xCorr()` (`src/lib/cs-xcorr.ts`) converts `number[]` inputs with `toBuffer()`, passes Buffers through unchanged, and calls `crossCorrelate()`. The public API is whatever `src/public-api.ts` exports.

The library used to wrap the `cs-xcorr` package. It no longer can: `dsp.js`, which `cs-xcorr` depends on, uses `this` as the global object on load, and that crashes in Angular's strict-mode bundles (but not in Node, so unit tests do not reveal it). `cs-xcorr` is now only a dev dependency that specs compare results against; `src/typings/cs-xcorr.d.ts` types it. Do not import it from library code.

Contract, kept identical to `cs-xcorr`:

- Buffers are read as **16-bit little-endian PCM**. Both must have the same non-zero, even byte length, otherwise it throws.
- `iMax` is a lag in samples. It is negative from the halfway point on.
- If either signal is all zeroes, `xcorr` and `xcorrMax` are `NaN` and `iMax` is 0.
- Lengths that are not a power of two are zero-padded to twice the next power of two, so `xcorr` can be longer than the input.

`buffer` is a peer dependency. Tests run in Node, where it can resolve to the built-in module rather than the npm polyfill browsers use, so check Buffer changes in a real browser too.

## Configuration notes

- The repo root is the Angular project root, so the root `package.json` is also the library's manifest. `exports` points at source; the build rewrites it and strips `scripts` and `devDependencies` for the package in `dist/ngx-xcorr`. Publish from there, never from the root.
- TypeScript is held at 6.0 because Angular 22 does not accept 7.x.
- `.editorconfig` specifies CRLF line endings, 4-space indentation (2 for JSON) and single quotes in TypeScript.
