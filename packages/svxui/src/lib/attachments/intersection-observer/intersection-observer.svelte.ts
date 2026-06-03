import { untrack } from 'svelte';
import type { IntersectionObserverOptions } from './types';

const defaultObserverOptions: IntersectionObserverInit = {
    threshold: 0.5
};

export function intersectionObserver(options: IntersectionObserverOptions) {
    return (node: Element) => {
        const enabled = options.enabled ?? true;
        if (!enabled) return;

        const observer = new IntersectionObserver(
            (entries, obs) => {
                untrack(() => options.onIntersection?.(entries, obs));
            },
            { ...defaultObserverOptions, ...options.observerOptions }
        );

        observer.observe(node);

        return () => observer.disconnect();
    };
}
