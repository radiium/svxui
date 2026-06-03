import { kbd } from '$lib/internals/kbd.js';
import { flushSync, tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { activeDescendant } from './active-descendant.svelte.js';
import type { ActiveDescendantOptions } from './types.js';

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

function mockOffsetParent(el: HTMLElement) {
    Object.defineProperty(el, 'offsetParent', {
        value: document.body,
        configurable: true
    });
}

function createItems(count = 3): HTMLElement[] {
    return Array.from({ length: count }).map((_, i) => {
        const btn = document.createElement('button');
        btn.dataset.activedescendantItem = '';
        btn.textContent = `Item ${i}`;
        mockOffsetParent(btn);
        return btn;
    });
}

function dispatchKey(el: HTMLElement, key: string) {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

function setup(container: HTMLElement, options?: ActiveDescendantOptions) {
    let destroy: (() => void) | undefined;
    flushSync(() => {
        destroy = activeDescendant(options)(container) ?? undefined;
    });
    return destroy;
}

/* -------------------------------------------------------------------------- */
/* Tests                                                                       */
/* -------------------------------------------------------------------------- */

describe('activeDescendant attachment', () => {
    let container: HTMLElement;
    let items: HTMLElement[];

    beforeEach(() => {
        document.body.innerHTML = '';
        container = document.createElement('div');
        document.body.appendChild(container);

        items = createItems(3);
        items.forEach((item) => container.appendChild(item));
    });

    it('sets aria-selected="true" on the first item by default', () => {
        const destroy = setup(container);

        expect(items[0].getAttribute('aria-selected')).toBe('true');
        expect(items[1].getAttribute('aria-selected')).toBe('false');
        expect(items[2].getAttribute('aria-selected')).toBe('false');

        destroy?.();
    });

    it('sets aria-activedescendant on the container pointing to the active item id', () => {
        const destroy = setup(container);

        const activeId = container.getAttribute('aria-activedescendant');
        expect(activeId).toBeTruthy();
        expect(items[0].id).toBe(activeId);

        destroy?.();
    });

    it('auto-assigns ids to items that have none', () => {
        const destroy = setup(container);

        items.forEach((item) => {
            expect(item.id).toBeTruthy();
        });

        destroy?.();
    });

    it('preserves existing ids on items', () => {
        items[0].id = 'my-custom-id';
        const destroy = setup(container);

        expect(items[0].id).toBe('my-custom-id');

        destroy?.();
    });

    it('sets tabindex="0" on the container if none is present', () => {
        const destroy = setup(container);

        expect(container.getAttribute('tabindex')).toBe('0');

        destroy?.();
    });

    it('does not override an existing tabindex on the container', () => {
        container.setAttribute('tabindex', '2');
        const destroy = setup(container);

        expect(container.getAttribute('tabindex')).toBe('2');

        destroy?.();
    });

    it('respects initialIndex = "last"', () => {
        const destroy = setup(container, { initialIndex: 'last' });

        expect(items[0].getAttribute('aria-selected')).toBe('false');
        expect(items[2].getAttribute('aria-selected')).toBe('true');
        expect(container.getAttribute('aria-activedescendant')).toBe(items[2].id);

        destroy?.();
    });

    it('respects numeric initialIndex', () => {
        const destroy = setup(container, { initialIndex: 1 });

        expect(items[1].getAttribute('aria-selected')).toBe('true');
        expect(container.getAttribute('aria-activedescendant')).toBe(items[1].id);

        destroy?.();
    });

    it('moves active item with ArrowDown (vertical, default)', () => {
        const destroy = setup(container);

        dispatchKey(container, kbd.ARROW_DOWN);

        expect(items[0].getAttribute('aria-selected')).toBe('false');
        expect(items[1].getAttribute('aria-selected')).toBe('true');
        expect(container.getAttribute('aria-activedescendant')).toBe(items[1].id);

        destroy?.();
    });

    it('moves active item with ArrowUp (vertical, default)', () => {
        const destroy = setup(container, { initialIndex: 2 });

        dispatchKey(container, kbd.ARROW_UP);

        expect(items[1].getAttribute('aria-selected')).toBe('true');
        expect(container.getAttribute('aria-activedescendant')).toBe(items[1].id);

        destroy?.();
    });

    it('does not go past the last item when loop=false', () => {
        const destroy = setup(container, { loop: false });

        dispatchKey(container, kbd.ARROW_DOWN);
        dispatchKey(container, kbd.ARROW_DOWN);
        dispatchKey(container, kbd.ARROW_DOWN);

        expect(items[2].getAttribute('aria-selected')).toBe('true');

        destroy?.();
    });

    it('wraps to last item when pressing ArrowUp on first with loop=true', () => {
        const destroy = setup(container, { loop: true });

        dispatchKey(container, kbd.ARROW_UP);

        expect(items[2].getAttribute('aria-selected')).toBe('true');
        expect(container.getAttribute('aria-activedescendant')).toBe(items[2].id);

        destroy?.();
    });

    it('wraps to first item when pressing ArrowDown on last with loop=true', () => {
        const destroy = setup(container, { loop: true, initialIndex: 'last' });

        dispatchKey(container, kbd.ARROW_DOWN);

        expect(items[0].getAttribute('aria-selected')).toBe('true');
        expect(container.getAttribute('aria-activedescendant')).toBe(items[0].id);

        destroy?.();
    });

    it('handles HOME key — jumps to first item', () => {
        const destroy = setup(container, { initialIndex: 2 });

        dispatchKey(container, kbd.HOME);

        expect(items[0].getAttribute('aria-selected')).toBe('true');
        expect(items[2].getAttribute('aria-selected')).toBe('false');

        destroy?.();
    });

    it('handles END key — jumps to last item', () => {
        const destroy = setup(container);

        dispatchKey(container, kbd.END);

        expect(items[2].getAttribute('aria-selected')).toBe('true');
        expect(items[0].getAttribute('aria-selected')).toBe('false');

        destroy?.();
    });

    it('uses ArrowLeft/ArrowRight for horizontal orientation', () => {
        const destroy = setup(container, { orientation: 'horizontal' });

        dispatchKey(container, kbd.ARROW_RIGHT);

        expect(items[1].getAttribute('aria-selected')).toBe('true');

        dispatchKey(container, kbd.ARROW_LEFT);

        expect(items[0].getAttribute('aria-selected')).toBe('true');

        destroy?.();
    });

    it('calls click() on item when activateOnNavigate=true', () => {
        const spy = vi.spyOn(items[1], 'click');
        const destroy = setup(container, { activateOnNavigate: true });

        dispatchKey(container, kbd.ARROW_DOWN);

        expect(spy).toHaveBeenCalledOnce();

        destroy?.();
    });

    it('does not call click() when activateOnNavigate=false', () => {
        const spy = vi.spyOn(items[1], 'click');
        const destroy = setup(container, { activateOnNavigate: false });

        dispatchKey(container, kbd.ARROW_DOWN);

        expect(spy).not.toHaveBeenCalled();

        destroy?.();
    });

    it('updates active item on click', () => {
        const destroy = setup(container);

        items[2].dispatchEvent(new MouseEvent('click', { bubbles: true }));

        expect(items[2].getAttribute('aria-selected')).toBe('true');
        expect(items[0].getAttribute('aria-selected')).toBe('false');
        expect(container.getAttribute('aria-activedescendant')).toBe(items[2].id);

        destroy?.();
    });

    it('ignores disabled items (aria-disabled)', () => {
        items[1].setAttribute('aria-disabled', 'true');

        const destroy = setup(container);

        // items[1] must not appear in the navigable list — ArrowDown skips to items[2]
        dispatchKey(container, kbd.ARROW_DOWN);

        expect(items[2].getAttribute('aria-selected')).toBe('true');

        destroy?.();
    });

    it('cleans up aria-activedescendant on destroy', () => {
        const destroy = setup(container);

        expect(container.hasAttribute('aria-activedescendant')).toBe(true);

        destroy?.();

        expect(container.hasAttribute('aria-activedescendant')).toBe(false);
    });

    it('stops reacting to keydown after destroy', () => {
        const destroy = setup(container);
        destroy?.();

        dispatchKey(container, kbd.ARROW_DOWN);

        expect(items[0].getAttribute('aria-selected')).toBe('true');
    });

    it('reacts to DOM mutations — item ajouté', async () => {
        const destroy = setup(container);

        const newItem = document.createElement('button');
        newItem.dataset.activedescendantItem = '';
        mockOffsetParent(newItem);
        container.appendChild(newItem);

        await tick();

        expect(newItem.getAttribute('aria-selected')).toBe('false');
        expect(items[0].getAttribute('aria-selected')).toBe('true');

        destroy?.();
    });

    it('reacts to DOM mutations — item supprimé', async () => {
        const destroy = setup(container, { initialIndex: 'last' });

        expect(items[2].getAttribute('aria-selected')).toBe('true');

        items[2].remove();
        await tick();

        expect(items[1].getAttribute('aria-selected')).toBe('true');

        destroy?.();
    });
});
