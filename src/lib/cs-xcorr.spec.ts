import { TestBed } from '@angular/core/testing';
import { Buffer } from 'buffer';

import { CsXCorrService } from './cs-xcorr';

describe('CsXCorrService', () => {
    let service: CsXCorrService;

    beforeEach(() => {
        service = TestBed.inject(CsXCorrService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should correlate raw PCM buffers', () => {
        const sig1 = Buffer.from([0, 6, 0, 0, 0, 4, 0, 2, 0, 16, 0, 2]);
        const sig2 = Buffer.from([0, 1, 0, 3, 0, 0, 0, 2, 0, 1, 0, 8]); // sig1 rotated and halved

        expect(service.xCorr(sig1, sig2).iMax).toBe(-1);
        expect(service.xCorr(sig2, sig1).iMax).toBe(1);
    });

    it('should treat each array element as one sample', () => {
        const sig1 = [1000, 0, 0, 0, 0, 0, 0, 0];
        const sig2 = [0, 0, 0, 500, 0, 0, 0, 0];

        expect(service.xCorr(sig1, sig2).iMax).toBe(-3);
        expect(service.xCorr(sig2, sig1).iMax).toBe(3);
    });

    it('should return every field declared by XCorr', () => {
        const signal = [100, -200, 300, -400];
        const result = service.xCorr(signal, signal);

        expect(result.xcorr).toBeInstanceOf(Float64Array);
        expect(result.xcorr.length).toBe(4);
        expect(result.xcorrMax).toBeCloseTo(1);
        expect(result.iMax).toBe(0);
    });

    it('should accept arrays with an odd number of samples', () => {
        expect(service.xCorr([1, 2, 3], [1, 2, 3]).iMax).toBe(0);
    });

    it('should return NaN and no lag for a silent signal', () => {
        const result = service.xCorr([0, 0, 0, 0], [1, 2, 3, 4]);

        expect(result.xcorrMax).toBeNaN();
        expect(result.iMax).toBe(0);
    });

    it('should reject signals of different lengths', () => {
        expect(() => service.xCorr([1, 2], [1, 2, 3])).toThrow(/different lengths/);
    });
});
