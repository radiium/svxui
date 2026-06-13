import type { Color } from '$lib/shared.types.js';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** Font size scale of the kbd. */
export type KbdSize = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

/**
 * Props for the `<Kbd>` component, extending native `<kbd>` HTML attributes.
 */
export type KbdProps = Omit<HTMLAttributes<HTMLElement>, 'color' | 'size'> & {
    /**
     * Reference to the rendered `<kbd>` DOM element.
     */
    ref?: HTMLElement;
    /**
     * Text color
     */
    color?: Color;
    /**
     * Font size
     */
    size?: KbdSize;
    /**
     * Text content to render
     */
    children?: Snippet<[void]>;
};
