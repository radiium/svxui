import type { AccordionBuilder, AccordionBuilderOptions } from '$lib/builders/accordion/index.js';
import type { Snippet } from 'svelte';

/**
 * Props for the `<Accordion>` component, extending `AccordionBuilderOptions`.
 */
export type AccordionProps<Value, Multiple extends boolean> = AccordionBuilderOptions<Value, Multiple> & {
    /**
     * Accordion content to render.
     * The snippet receives the AccordionBuilder instance as parameter.
     */
    children?: Snippet<[AccordionBuilder<Value, Multiple>]>;
};
