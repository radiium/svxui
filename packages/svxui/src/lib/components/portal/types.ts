import type { PortalOptions } from '$lib/attachments/portal/types.js';
import type { Snippet } from 'svelte';

/**
 * Props for the `<Portal>` component, extending `PortalOptions`.
 */
export type PortalProps = PortalOptions & {
    /**
     * Portal content to render
     */
    children?: Snippet<[void]>;
};
