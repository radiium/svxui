import type { ListboxBuilder, ListboxBuilderOptions } from '$lib/builders/listbox/index.js';
import type { Snippet } from 'svelte';

/** Snippet props passed to the listbox root slot. */
export type ListboxRootSnippetProps = {
    readonly rootAttrs: Record<string, unknown>;
};

/**
 * Props for the `<Listbox>` component, extending `ListboxBuilderOptions`.
 */
export type ListboxProps<Value, Multiple extends boolean> = ListboxBuilderOptions<Value, Multiple> & {
    /**
     * Listbox content to render
     * The snippet receives the ListboxBuilder instance as parameter.
     */
    children?: Snippet<[ListboxBuilder<Value, Multiple>]>;
};
