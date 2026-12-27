import { toBuffer } from './to-buffer';

describe('toBuffer', () => {
    it('should round-trip samples across the 16-bit range', () => {
        const samples = [-32768, -1, 0, 1, 256, 32767];
        const buffer = toBuffer(samples);

        expect(buffer.length).toBe(12);
        expect(samples.map((_, i) => buffer.readInt16LE(i * 2))).toEqual(samples);
    });

    it('should truncate fractions', () => {
        expect(toBuffer([1.9]).readInt16LE(0)).toBe(1);
        expect(toBuffer([-1.9]).readInt16LE(0)).toBe(-1);
    });

    it.each([32768, -32769, NaN, Infinity])('should reject %s', (sample) => {
        expect(() => toBuffer([sample])).toThrow(RangeError);
    });
});
