declare module 'cs-xcorr/xcorr.js' {
    export function Xcorr(
        sig1: Uint8Array,
        sig2: Uint8Array
    ): { xcorr: Float64Array; xcorrMax: number; iMax: number };
}
