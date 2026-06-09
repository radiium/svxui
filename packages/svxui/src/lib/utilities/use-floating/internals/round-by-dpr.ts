import { isBrowser } from '$lib/internals/is.js';

/**
 * Round a pixel value to the nearest sub-pixel boundary for the current device pixel ratio.
 * @param value The raw pixel value to round
 * @returns The value rounded to the nearest DPR-aligned pixel
 */
export function roundByDPR(value: number) {
    const dpr = isBrowser() ? window.devicePixelRatio || 1 : 1;
    return Math.round(value * dpr) / dpr;
}
