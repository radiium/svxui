import { beforeEach, describe, expect, it, vi } from 'vitest';
import { intersectionObserver } from './intersection-observer.svelte.js';

describe('intersectionObserver attachment', () => {
    let element: HTMLElement;

    beforeEach(() => {
        document.body.innerHTML = '';
        element = document.createElement('div');
        element.style.width = '100px';
        element.style.height = '100px';
        document.body.appendChild(element);
    });

    it('calls onIntersection with initial intersection state', async () => {
        const onIntersection = vi.fn();
        const cleanup = intersectionObserver({ onIntersection })(element);

        await vi.waitFor(() => expect(onIntersection).toHaveBeenCalled());

        const [entries] = onIntersection.mock.calls[0];
        expect(entries[0].target).toBe(element);

        cleanup?.();
    });

    it('passes IntersectionObserver instance as second argument', async () => {
        const onIntersection = vi.fn();
        const cleanup = intersectionObserver({ onIntersection })(element);

        await vi.waitFor(() => expect(onIntersection).toHaveBeenCalled());

        const [, observer] = onIntersection.mock.calls[0];
        expect(observer).toBeInstanceOf(IntersectionObserver);

        cleanup?.();
    });

    it('does nothing when enabled is false', async () => {
        const onIntersection = vi.fn();
        intersectionObserver({ onIntersection, enabled: false })(element);

        await new Promise((resolve) => setTimeout(resolve, 100));
        expect(onIntersection).not.toHaveBeenCalled();
    });

    it('stops observing after cleanup', async () => {
        const onIntersection = vi.fn();
        const cleanup = intersectionObserver({ onIntersection })(element);

        await vi.waitFor(() => expect(onIntersection).toHaveBeenCalled());
        onIntersection.mockClear();

        cleanup?.();

        // Retirer l'élément du DOM déclencherait un callback si l'observer était encore actif
        document.body.removeChild(element);

        await new Promise((resolve) => setTimeout(resolve, 100));
        expect(onIntersection).not.toHaveBeenCalled();
    });

    it('respects custom threshold in observerOptions', async () => {
        const onIntersection = vi.fn();
        const cleanup = intersectionObserver({
            onIntersection,
            observerOptions: { threshold: 0 }
        })(element);

        await vi.waitFor(() => expect(onIntersection).toHaveBeenCalled());

        cleanup?.();
    });

    it('respects custom root in observerOptions', async () => {
        const root = document.createElement('div');
        root.style.width = '200px';
        root.style.height = '200px';
        root.style.overflow = 'hidden';
        root.style.position = 'relative';
        document.body.appendChild(root);

        const target = document.createElement('div');
        target.style.width = '50px';
        target.style.height = '50px';
        root.appendChild(target);

        const onIntersection = vi.fn();
        const cleanup = intersectionObserver({
            onIntersection,
            observerOptions: { root, threshold: 0 }
        })(target);

        await vi.waitFor(() => expect(onIntersection).toHaveBeenCalled());

        const [entries] = onIntersection.mock.calls[0];
        expect(entries[0].target).toBe(target);

        cleanup?.();
    });
});
