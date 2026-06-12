import type { AccordionOptions, AccordionReturn } from '$lib/builders/experimental/accordion';
import type { Snippet } from 'svelte';

/**
 * Props for the `<Accordion>` component, extending `AccordionOptions`.
 */
export type AccordionProps<Multiple extends boolean> = AccordionOptions<Multiple> & {
    /**
     * Accordion content to render.
     * The snippet receives the useAccordion instance as parameter.
     */
    children?: Snippet<[AccordionReturn<Multiple>]>;
};
