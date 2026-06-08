import { untrack } from 'svelte';
import type { ResizeObserverOptions } from './types.js';

/**
 * Observes size changes on a bound element and triggers a callback on each resize.
 */
export function resizeObserver(options: ResizeObserverOptions) {
    return (node: Element) => {
        const enabled = options.enabled ?? true;
        if (!enabled) return;

        const observer = new ResizeObserver((entries, obs) => {
            untrack(() => options.onResize?.(entries, obs));
        });

        observer.observe(node, options.observerOptions);

        return () => observer.disconnect();
    };
}
