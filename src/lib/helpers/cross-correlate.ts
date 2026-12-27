import { Buffer } from 'buffer';
import { XCorr } from '../interfaces/XCorr.model';

const BYTES_PER_SAMPLE = 2;

/**
 * Normalised ring cross-correlation of two 16-bit little-endian PCM signals of identical length.
 * Produces the same results as `Xcorr` from cs-xcorr, which cannot be bundled as strict-mode code.
 */
export function crossCorrelate(signal1: Buffer, signal2: Buffer): XCorr {
    if (signal1.length !== signal2.length) {
        throw new Error(`xCorr: signals have different lengths ${signal1.length} vs ${signal2.length}`);
    }

    if (signal1.length === 0 || signal1.length % BYTES_PER_SAMPLE !== 0) {
        throw new Error('xCorr: signals do not seem to be 16-bit PCM.');
    }

    const size = paddedSize(signal1.length / BYTES_PER_SAMPLE);
    const real1 = readSamples(signal1, size);
    const real2 = readSamples(signal2, size);
    const scale = rms(real1) * rms(real2) * size * size;
    const imag1 = new Float64Array(size);
    const imag2 = new Float64Array(size);

    fft(real1, imag1);
    fft(real2, imag2);

    // Conjugate of F1 * conj(F2): the real part of its forward transform is the unscaled inverse transform.
    const real = real1.map((re, i) => re * real2[i] + imag1[i] * imag2[i]);
    const imag = real1.map((re, i) => re * imag2[i] - imag1[i] * real2[i]);

    fft(real, imag);

    const xcorr = real.map((value) => value / scale);
    const max = xcorr.reduce((best, value, i) => Math.abs(value) > Math.abs(xcorr[best]) ? i : best, 0);

    return {
        xcorr,
        xcorrMax: xcorr[max],
        iMax: max < size / 2 ? max : max - size
    };
}

/** Powers of two are kept; other lengths get enough zeroes that the ring does not wrap onto the signal. */
function paddedSize(samples: number): number {
    let size = 1;

    while (size < samples) {
        size *= 2;
    }

    return size === samples ? size : size * 2;
}

function readSamples(signal: Buffer, size: number): Float64Array {
    const samples = new Float64Array(size);

    for (let i = 0; i < signal.length / BYTES_PER_SAMPLE; i++) {
        samples[i] = signal.readInt16LE(i * BYTES_PER_SAMPLE);
    }

    return samples;
}

function rms(samples: Float64Array): number {
    return Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
}

/** In-place radix-2 forward FFT. The length must be a power of two. */
function fft(real: Float64Array, imag: Float64Array): void {
    const size = real.length;

    // Reorder by bit-reversed index.
    for (let i = 1, j = 0; i < size; i++) {
        let bit = size >> 1;

        for (; j & bit; bit >>= 1) {
            j ^= bit;
        }

        j ^= bit;

        if (i < j) {
            [real[i], real[j]] = [real[j], real[i]];
            [imag[i], imag[j]] = [imag[j], imag[i]];
        }
    }

    for (let half = 1; half < size; half *= 2) {
        for (let k = 0; k < half; k++) {
            const cos = Math.cos(Math.PI * k / half);
            const sin = -Math.sin(Math.PI * k / half);

            for (let even = k; even < size; even += half * 2) {
                const odd = even + half;
                const re = real[odd] * cos - imag[odd] * sin;
                const im = real[odd] * sin + imag[odd] * cos;

                real[odd] = real[even] - re;
                imag[odd] = imag[even] - im;
                real[even] += re;
                imag[even] += im;
            }
        }
    }
}
