# Ngx-xcorr

FFT-based cross-correlation of two signals for Angular. Gives the same results as [cs-xcorr](https://github.com/ConnorSmith-pf/xcorr).

## Install

```bash
npm install ngx-xcorr buffer
```

Version 2 requires Angular 22. `buffer` provides the `Buffer` implementation in the browser.

## Usage

```ts
import { Component, inject } from '@angular/core';
import { CsXCorrService } from 'ngx-xcorr';

@Component({ selector: 'app-root', template: '{{ result.iMax }}' })
export class App {
    result = inject(CsXCorrService).xCorr([1000, 0, 0, 0], [0, 500, 0, 0]); // iMax === -1
}
```

Both signals must have the same length. Pass either:

- an array with one sample per element, each within the 16-bit range (-32768 to 32767). Fractions are truncated, so scale normalised [-1, 1] audio first, e.g. `Math.round(x * 32767)`; or
- a `Buffer` that already contains 16-bit little-endian PCM.

The result contains:

- `xcorr`: the correlation profile, as a `Float64Array`
- `xcorrMax`: the value with the largest magnitude
- `iMax`: the lag, in samples, at which it occurs. Negative from the halfway point on

If either signal is silent (all zeroes), the correlation is undefined: `xcorr` and `xcorrMax` are `NaN` and `iMax` is 0.

`buffer` is a CommonJS package, so Angular warns about it when building your app. To silence the warning, add `"allowedCommonJsDependencies": ["buffer"]` to the build options in `angular.json`.

## Upgrading from v1

Version 2 has breaking changes. Check this one first, because it changes results **without an error**:

- **Number arrays:** each element is now one 16-bit sample. Version 1 stored each element as a single byte and read pairs of elements as one sample. If your arrays hold raw PCM bytes, keep the v1 results by passing Buffers:

  ```ts
  xcorr.xCorr(bytes1, bytes2);                           // v1
  xcorr.xCorr(Buffer.from(bytes1), Buffer.from(bytes2)); // v2, with Buffer imported from 'buffer'
  ```

- **Result fields:** the `XCorr` type now declares `xcorr` and `xcorrMax`, the names always returned at runtime, instead of `xCorr` and `xCorrMax`.
- **Dependencies:** Angular 22 and `buffer` are required. `cs-xcorr` and `dsp.js` are no longer needed.

See the [changelog](https://github.com/ConnorSmith-pf/ngx-xcorr/blob/master/CHANGELOG.md) for details.
