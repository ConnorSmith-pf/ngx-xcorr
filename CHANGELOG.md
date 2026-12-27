# Changelog

## 2.0.0

### Breaking changes

- Requires Angular 22.
- The correlation is now computed inside this library. `cs-xcorr` and `dsp.js` are no longer peer dependencies: `dsp.js` crashes on load in the strict-mode bundles that current Angular produces. Results match cs-xcorr.
- `buffer` is now a declared peer dependency.
- `XCorr` now matches what cs-xcorr returns: `xCorr: Buffer` is now `xcorr: Float64Array`, and `xCorrMax` is now `xcorrMax`. The old names were always `undefined` at runtime.
- **Number arrays give different results, without an error.** `toBuffer()`, and therefore arrays passed to `xCorr()`, now encode each element as one 16-bit sample. Previously each element became a single byte, so values wrapped modulo 256 and pairs of elements were read as one sample. For example, pulses at positions 0 and 3 used to give an `iMax` of -1 and now give the correct -3.
  - If you pass arrays of samples, your results are now correct, but `iMax`, `xcorrMax` and the length of `xcorr` will change.
  - If you pass arrays of raw PCM bytes, pass `Buffer.from(bytes)` instead to keep the v1 results.
  - Values outside the 16-bit range now throw a `RangeError`.
  - Results for `Buffer` inputs are unchanged, apart from floating-point rounding. When several lags tie for the maximum, a different one of them may be reported.

### Tooling

- Replaced ng-packagr with `@angular/build:library`, Karma with Vitest, and TSLint with ESLint.
