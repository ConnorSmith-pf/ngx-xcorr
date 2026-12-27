import { Injectable } from '@angular/core';
import { Buffer } from 'buffer';
import { crossCorrelate } from './helpers/cross-correlate';
import { toBuffer } from './helpers/to-buffer';
import { XCorr } from './interfaces/XCorr.model';

@Injectable({
    providedIn: 'root',
})
export class CsXCorrService {
    /**
     * Cross-correlates two signals of identical length.
     * Arrays hold one sample per element; Buffers must already be 16-bit little-endian PCM.
     */
    public xCorr(dataset1: Array<number> | Buffer, dataset2: Array<number> | Buffer): XCorr {
        return crossCorrelate(
            Array.isArray(dataset1) ? toBuffer(dataset1) : dataset1,
            Array.isArray(dataset2) ? toBuffer(dataset2) : dataset2
        );
    }
}
