import { Buffer } from 'buffer';
import { Xcorr } from 'cs-xcorr/xcorr.js';

import { crossCorrelate } from './cross-correlate';
import { toBuffer } from './to-buffer';

/** Deterministic pseudo-random 16-bit samples. */
function noise(length: number, seed: number): number[] {
    let state = seed;

    return Array.from({ length }, () => {
        state = (Math.imul(state, 1103515245) + 12345) >>> 0;

        return (state >>> 16) - 32768;
    });
}

describe('crossCorrelate', () => {
    it.each([1, 2, 3, 5, 8, 12, 64, 100, 1000, 1024])('should match cs-xcorr for %i samples', (length) => {
        const signal1 = toBuffer(noise(length, 1));
        const signal2 = toBuffer(noise(length, 2));
        const actual = crossCorrelate(signal1, signal2);
        const expected = Xcorr(signal1, signal2);

        expect(actual.iMax).toBe(expected.iMax);
        expect(actual.xcorrMax).toBeCloseTo(expected.xcorrMax, 9);
        expect(actual.xcorr.length).toBe(expected.xcorr.length);

        const largestError = actual.xcorr.reduce((max, value, i) => Math.max(max, Math.abs(value - expected.xcorr[i])), 0);
        expect(largestError).toBeLessThan(1e-9);
    });

    it('should reject empty signals and partial samples', () => {
        expect(() => crossCorrelate(Buffer.alloc(0), Buffer.alloc(0))).toThrow(/16-bit PCM/);
        expect(() => crossCorrelate(Buffer.alloc(3), Buffer.alloc(3))).toThrow(/16-bit PCM/);
    });
});
