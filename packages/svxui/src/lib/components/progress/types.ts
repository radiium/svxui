import type { Color, Radius } from '$lib/shared.types.js';
import type { HTMLAttributes } from 'svelte/elements';

/** Height scale of the progress bar. */
export type ProgressSize = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

/**
 * Props for the `<Progress>` component, extending native `<div>` HTML attributes.
 */
export type ProgressProps = Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'size'> & {
    /**
     * Reference to the rendered DOM element.
     */
    ref?: HTMLDivElement;
    /**
     * Current progress value. When `undefined`, the bar is in indeterminate state.
     */
    value?: number;
    /**
     * Returns a human-readable label for the current value, used as `aria-valuetext`.
     * Falls back to `"X%"` when omitted.
     */
    getValueLabel?: (value: number, max: number) => string;
    /**
     * Maximum value. Must be greater than 0.
     * @default 100
     */
    max?: number;
    /**
     * Accent color of the progress bar.
     */
    color?: Color;
    /**
     * Border-radius scale of the progress bar.
     */
    radius?: Radius;
    /**
     * Height scale of the progress bar.
     * @default '3'
     */
    size?: ProgressSize;
};
