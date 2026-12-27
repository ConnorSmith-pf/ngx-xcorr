export interface XCorr {
    /** Raw cross-correlation profile, normalised to [-1, 1]. All `NaN` if either signal is silent (all zeroes). */
    xcorr: Float64Array;
    /** Value of the profile with the largest magnitude. */
    xcorrMax: number;
    /** Lag, in samples, at which `xcorrMax` occurs. Negative from the halfway point on; 0 if either signal is silent. */
    iMax: number;
}
