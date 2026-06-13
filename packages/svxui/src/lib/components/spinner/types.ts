import type { Color } from '$lib/shared.types.js';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** Size scale of the spinner. */
export type SpinnerSize = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

/**
 * Props for the `<Spinner>` component, extending native `<span>` HTML attributes.
 */
export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, 'color' | 'size'> & {
    /**
     * Reference to the rendered `<span>` DOM element.
     */
    ref?: HTMLSpanElement;
    /**
     * Accent color of the spinner.
     */
    color?: Color;
    /**
     * Size scale of the spinner.
     * @default '3'
     */
    size?: SpinnerSize;
    /**
     * When `true`, renders the spinner. When `false`, renders `children` instead.
     * @default true
     */
    loading?: boolean;
    /**
     * Content to render when `loading` is `false`.
     */
    children?: Snippet;
};
