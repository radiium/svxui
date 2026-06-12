import type { TabsOptions, TabsReturn } from '$lib/builders/tabs/index.js';
import type { Snippet } from 'svelte';

/**
 * Props for the `<Tabs>` component, extending `TabsOptions`.
 */
export type TabsProps = TabsOptions & {
    /**
     * Tab content to render
     * The snippet receives the useTabs instance as parameter.
     */
    children?: Snippet<[TabsReturn]>;
};
