import { Buffer } from 'buffer';

const BYTES_PER_SAMPLE = 2;

/**
 * Encodes samples as 16-bit little-endian PCM, the format cs-xcorr reads.
 * Fractions are truncated.
 * @throws RangeError if a sample is not a number within [-32768, 32767].
 */
export function toBuffer(array: Array<number>): Buffer {
    const buffer = Buffer.alloc(array.length * BYTES_PER_SAMPLE);

    array.forEach((sample, i) => {
        // Also rejects NaN, which would otherwise be written as 0.
        if (!(sample >= -32768 && sample <= 32767)) {
            throw new RangeError(`toBuffer: sample ${sample} at index ${i} is not a 16-bit integer value.`);
        }

        buffer.writeInt16LE(Math.trunc(sample), i * BYTES_PER_SAMPLE);
    });

    return buffer;
}
