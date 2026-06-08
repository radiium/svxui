import { kbd } from '$lib/internals/kbd.js';
import { flushSync, tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { rovingFocus } from './roving-focus.svelte.js';
import type { RovingFocusOptions } from './types.js';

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
        btn.dataset.rovingItem = '';
        btn.textContent = `Item ${i}`;
        mockOffsetParent(btn);
        return btn;
    });
}

function dispatchKey(el: HTMLElement, key: string) {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

// The attachment calls flushSync() on init — wrap in flushSync to ensure setup is synchronous.
function setup(container: HTMLElement, props?: RovingFocusOptions) {
    let destroy: (() => void) | undefined;
    flushSync(() => {
        destroy = rovingFocus(props)(container) ?? undefined;
    });
    return destroy;
}

/* -------------------------------------------------------------------------- */
/* Tests                                                                       */
/* -------------------------------------------------------------------------- */

describe('rovingFocus attachment', () => {
    let container: HTMLElement;
    let items: HTMLElement[];

    beforeEach(() => {
        document.body.innerHTML = '';
        container = document.createElement('div');
        document.body.appendChild(container);

        items = createItems(3);
        items.forEach((item) => container.appendChild(item));
    });

    it('initializes focus on the first item by default', () => {
        const destroy = setup(container);

        expect(items[0].tabIndex).toBe(0);
        expect(items[1].tabIndex).toBe(-1);
        expect(items[2].tabIndex).toBe(-1);

        destroy?.();
    });

    it('respects initialIndex = "last"', () => {
        const destroy = setup(container, { initialIndex: 'last' });

        expect(items[0].tabIndex).toBe(-1);
        expect(items[1].tabIndex).toBe(-1);
        expect(items[2].tabIndex).toBe(0);

        destroy?.();
    });

    it('respects numeric initialIndex', () => {
        const destroy = setup(container, { initialIndex: 1 });

        expect(items[0].tabIndex).toBe(-1);
        expect(items[1].tabIndex).toBe(0);
        expect(items[2].tabIndex).toBe(-1);

        destroy?.();
    });

    it('moves focus with ArrowDown (vertical, default)', () => {
        const destroy = setup(container);

        dispatchKey(container, kbd.ARROW_DOWN);

        expect(items[0].tabIndex).toBe(-1);
        expect(items[1].tabIndex).toBe(0);
        expect(items[2].tabIndex).toBe(-1);

        destroy?.();
    });

    it('moves focus with ArrowUp (vertical, default)', () => {
        const destroy = setup(container, { initialIndex: 2 });

        dispatchKey(container, kbd.ARROW_UP);

        expect(items[1].tabIndex).toBe(0);

        destroy?.();
    });

    it('does not go past the last item when loop=false', () => {
        const destroy = setup(container, { loop: false });

        dispatchKey(container, kbd.ARROW_DOWN);
        dispatchKey(container, kbd.ARROW_DOWN);
        dispatchKey(container, kbd.ARROW_DOWN); // beyond last

        expect(items[2].tabIndex).toBe(0);

        destroy?.();
    });

    it('does not go before the first item when loop=false', () => {
        const destroy = setup(container, { loop: false });

        dispatchKey(container, kbd.ARROW_UP); // already at start

        expect(items[0].tabIndex).toBe(0);

        destroy?.();
    });

    it('wraps to last item when pressing ArrowUp on first with loop=true', () => {
        const destroy = setup(container, { loop: true });

        dispatchKey(container, kbd.ARROW_UP);

        expect(items[2].tabIndex).toBe(0);

        destroy?.();
    });

    it('wraps to first item when pressing ArrowDown on last with loop=true', () => {
        const destroy = setup(container, { loop: true, initialIndex: 'last' });

        dispatchKey(container, kbd.ARROW_DOWN);

        expect(items[0].tabIndex).toBe(0);

        destroy?.();
    });

    it('handles HOME key — jumps to first item', () => {
        const destroy = setup(container, { initialIndex: 2 });

        dispatchKey(container, kbd.HOME);

        expect(items[0].tabIndex).toBe(0);
        expect(items[2].tabIndex).toBe(-1);

        destroy?.();
    });

    it('handles END key — jumps to last item', () => {
        const destroy = setup(container);

        dispatchKey(container, kbd.END);

        expect(items[2].tabIndex).toBe(0);
        expect(items[0].tabIndex).toBe(-1);

        destroy?.();
    });

    it('calls click() on focused item when activateOnFocus=true', () => {
        const spy = vi.spyOn(items[1], 'click');
        const destroy = setup(container, { activateOnFocus: true });

        dispatchKey(container, kbd.ARROW_DOWN);

        expect(spy).toHaveBeenCalledOnce();

        destroy?.();
    });

    it('does not call click() when activateOnFocus=false', () => {
        const spy = vi.spyOn(items[1], 'click');
        const destroy = setup(container, { activateOnFocus: false });

        dispatchKey(container, kbd.ARROW_DOWN);

        expect(spy).not.toHaveBeenCalled();

        destroy?.();
    });

    it('updates currentIndex on mouse click', () => {
        const destroy = setup(container);

        items[2].dispatchEvent(new MouseEvent('click', { bubbles: true }));

        expect(items[2].tabIndex).toBe(0);
        expect(items[0].tabIndex).toBe(-1);

        // ArrowDown from items[2] without loop — stays on items[2]
        dispatchKey(container, kbd.ARROW_DOWN);
        expect(items[2].tabIndex).toBe(0);

        destroy?.();
    });

    it('uses ArrowLeft/ArrowRight for horizontal orientation', () => {
        const destroy = setup(container, { orientation: 'horizontal' });

        dispatchKey(container, kbd.ARROW_RIGHT);

        expect(items[1].tabIndex).toBe(0);
        expect(items[0].tabIndex).toBe(-1);

        dispatchKey(container, kbd.ARROW_LEFT);

        expect(items[0].tabIndex).toBe(0);
        expect(items[1].tabIndex).toBe(-1);

        destroy?.();
    });

    it('ignores ArrowUp/ArrowDown for horizontal orientation', () => {
        const destroy = setup(container, { orientation: 'horizontal' });

        dispatchKey(container, kbd.ARROW_DOWN);
        dispatchKey(container, kbd.ARROW_UP);

        expect(items[0].tabIndex).toBe(0);

        destroy?.();
    });

    it('reacts to DOM mutations — item added', async () => {
        const destroy = setup(container);

        const newItem = document.createElement('button');
        newItem.dataset.rovingItem = '';
        newItem.textContent = 'Item 3';
        mockOffsetParent(newItem);
        container.appendChild(newItem);

        await tick();

        expect(newItem.tabIndex).toBe(-1);
        expect(items[0].tabIndex).toBe(0);

        destroy?.();
    });

    it('reacts to DOM mutations — item removed', async () => {
        const destroy = setup(container, { initialIndex: 'last' });

        expect(items[2].tabIndex).toBe(0);

        items[2].remove();
        await tick();

        // currentIndex (2) >= new length (2) — clamped to 1
        expect(items[1].tabIndex).toBe(0);

        destroy?.();
    });

    it('stops reacting after destroy()', () => {
        const destroy = setup(container);
        destroy?.();

        dispatchKey(container, kbd.ARROW_DOWN);

        // L'état initial doit être préservé
        expect(items[0].tabIndex).toBe(0);
        expect(items[1].tabIndex).toBe(-1);
        expect(items[2].tabIndex).toBe(-1);
    });

    it('ignores keys that are not in allowedKeys', () => {
        const destroy = setup(container);

        dispatchKey(container, 'Tab');
        dispatchKey(container, 'Enter');
        dispatchKey(container, ' ');

        expect(items[0].tabIndex).toBe(0);

        destroy?.();
    });
});
