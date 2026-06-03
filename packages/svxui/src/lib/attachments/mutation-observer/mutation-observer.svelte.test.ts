import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mutationObserver } from './mutation-observer.svelte.js';

describe('mutationObserver attachment', () => {
    let container: HTMLElement;

    beforeEach(() => {
        document.body.innerHTML = '';
        container = document.createElement('div');
        document.body.appendChild(container);
    });

    it('calls onMutation when a child is added', async () => {
        const onMutation = vi.fn();
        const cleanup = mutationObserver({ onMutation })(container);

        const child = document.createElement('span');
        container.appendChild(child);

        await vi.waitFor(() => expect(onMutation).toHaveBeenCalled());

        const [mutations] = onMutation.mock.calls[0];
        expect(mutations[0].type).toBe('childList');
        expect(mutations[0].addedNodes).toContain(child);

        cleanup?.();
    });

    it('calls onMutation when a child is removed', async () => {
        const child = document.createElement('span');
        container.appendChild(child);

        const onMutation = vi.fn();
        const cleanup = mutationObserver({ onMutation })(container);

        container.removeChild(child);

        await vi.waitFor(() => expect(onMutation).toHaveBeenCalled());

        const [mutations] = onMutation.mock.calls[0];
        expect(mutations[0].type).toBe('childList');
        expect(mutations[0].removedNodes).toContain(child);

        cleanup?.();
    });

    it('passes MutationObserver instance as second argument to onMutation', async () => {
        const onMutation = vi.fn();
        const cleanup = mutationObserver({ onMutation })(container);

        container.appendChild(document.createElement('span'));

        await vi.waitFor(() => expect(onMutation).toHaveBeenCalled());

        const [, observer] = onMutation.mock.calls[0];
        expect(observer).toBeInstanceOf(MutationObserver);

        cleanup?.();
    });

    it('does nothing when enabled is false', async () => {
        const onMutation = vi.fn();
        mutationObserver({ onMutation, enabled: false })(container);

        container.appendChild(document.createElement('span'));

        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(onMutation).not.toHaveBeenCalled();
    });

    it('stops observing after cleanup', async () => {
        const onMutation = vi.fn();
        const cleanup = mutationObserver({ onMutation })(container);

        cleanup?.();

        container.appendChild(document.createElement('span'));

        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(onMutation).not.toHaveBeenCalled();
    });

    it('observes attribute changes when observerOptions includes attributes', async () => {
        const onMutation = vi.fn();
        const cleanup = mutationObserver({
            onMutation,
            observerOptions: { attributes: true, childList: false }
        })(container);

        container.setAttribute('data-test', 'value');

        await vi.waitFor(() => expect(onMutation).toHaveBeenCalled());

        const [mutations] = onMutation.mock.calls[0];
        expect(mutations[0].type).toBe('attributes');
        expect(mutations[0].attributeName).toBe('data-test');

        cleanup?.();
    });

    it('does not observe attributes by default', async () => {
        const onMutation = vi.fn();
        const cleanup = mutationObserver({ onMutation })(container);

        container.setAttribute('data-test', 'value');

        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(onMutation).not.toHaveBeenCalled();

        cleanup?.();
    });

    it('observes subtree changes when observerOptions includes subtree', async () => {
        const onMutation = vi.fn();
        const child = document.createElement('div');
        container.appendChild(child);

        const cleanup = mutationObserver({
            onMutation,
            observerOptions: { childList: true, subtree: true }
        })(container);

        child.appendChild(document.createElement('span'));

        await vi.waitFor(() => expect(onMutation).toHaveBeenCalled());

        cleanup?.();
    });
});
