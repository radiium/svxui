import { untrack } from 'svelte';
import type { MutationObserverOptions } from './types.js';

const defaultObserverOptions: MutationObserverInit = {
    childList: true,
    subtree: false,
    attributes: false,
    characterData: false
};

/**
 * Observes DOM changes on a bound element and triggers a callback when child nodes, attributes, or character data are mutated.
 */
export function mutationObserver(options: MutationObserverOptions) {
    return (node: HTMLElement) => {
        const enabled = options.enabled ?? true;
        if (!enabled) return;

        const observer = new MutationObserver((mutations, obs) => {
            untrack(() => options.onMutation?.(mutations, obs));
        });

        observer.observe(node, { ...defaultObserverOptions, ...options.observerOptions });

        return () => observer.disconnect();
    };
}
