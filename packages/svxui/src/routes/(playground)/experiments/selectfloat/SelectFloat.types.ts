import type { ListboxOptions, SelectionStateValue } from '$lib/index.js';
import type { Snippet } from 'svelte';

export type SelectFloatProps<V, M extends boolean> = ListboxOptions<M> & {
    options: V[];
    placeholder?: string;
    renderValue?: Snippet<[SelectionStateValue<V, M>]>;
    renderOption?: Snippet<[V, Record<string, unknown>]>;
    renderOptionLabel?: Snippet<[V]>;
};
