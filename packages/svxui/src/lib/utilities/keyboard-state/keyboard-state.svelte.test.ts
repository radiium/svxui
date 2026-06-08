import { flushSync } from 'svelte';
import { beforeEach, describe, expect, vi } from 'vitest';
import { itWithEffect } from '../../../tests/util.svelte.js';
import { KeyboardState } from './keyboard-state.svelte.js';

describe('KeyboardState', () => {
    let keyboard!: KeyboardState;

    /**
     * Forces the initialization of the KeyboardState instance's reactivity
     */
    function initReactivity() {
        $effect(() => {
            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            keyboard.all;
        });
    }

    /**
     * Dispatch keydown event on window
     * @param key
     * @param options
     */
    function keydown(key: string, options: Partial<KeyboardEventInit> = {}) {
        flushSync();
        window.dispatchEvent(
            new KeyboardEvent('keydown', {
                key, //
                bubbles: true,
                cancelable: true,
                ...options
            })
        );
        flushSync();
    }

    /**
     * Dispatch keyup event on window
     * @param key
     * @param options
     */
    function keyup(key: string, options: Partial<KeyboardEventInit> = {}) {
        flushSync();
        window.dispatchEvent(
            new KeyboardEvent('keyup', {
                key, //
                bubbles: true,
                cancelable: true,
                ...options
            })
        );
        flushSync();
    }

    beforeEach(() => {
        keyboard = new KeyboardState();
    });

    itWithEffect('registers a single key', () => {
        initReactivity();

        keydown('a');
        expect(keyboard.all).toContain('a');

        keyup('a');
        expect(keyboard.all).not.toContain('a');
    });

    itWithEffect('keeps only one non-modifier key at a time', () => {
        initReactivity();

        keydown('a');
        keydown('b');

        expect(keyboard.all).toContain('b');
        expect(keyboard.all).not.toContain('a');
    });

    itWithEffect('keeps modifiers with a regular key', () => {
        initReactivity();

        keydown('Shift');
        keydown('a');

        expect(keyboard.all).toEqual(expect.arrayContaining(['shift', 'a']));
    });

    itWithEffect('removes regular keys when a modifier is released', () => {
        initReactivity();

        keydown('Shift');
        keydown('a');
        keyup('Shift');

        expect(keyboard.all).not.toContain('a');
        expect(keyboard.all).not.toContain('shift');
    });

    itWithEffect('triggers a callback when a combo is pressed', () => {
        initReactivity();

        const cb = vi.fn();
        keyboard.on('control+a', cb);

        keydown('Control');
        keydown('a');

        expect(cb).toHaveBeenCalledOnce();
    });

    itWithEffect('does not retrigger the callback while the combo remains active', () => {
        initReactivity();

        const cb = vi.fn();
        keyboard.on('control+a', cb);

        keydown('Control');
        keydown('a');
        keydown('a', { repeat: true });

        expect(cb).toHaveBeenCalledOnce();
    });

    itWithEffect('re-triggers the callback after the combo is released', () => {
        initReactivity();

        const cb = vi.fn();
        keyboard.on('control+a', cb);

        keydown('Control');
        keydown('a');
        keyup('a');
        keydown('a');

        expect(cb).toHaveBeenCalledTimes(2);
    });

    itWithEffect('has() returns true when the combo is active', () => {
        initReactivity();

        keydown('Alt');
        keydown('b');

        expect(keyboard.has('alt+b')).toBe(true);
        expect(keyboard.has('alt+c')).toBe(false);
    });

    itWithEffect('resets everything on blur', () => {
        initReactivity();

        keydown('a');
        expect(keyboard.all.length).toBe(1);

        window.dispatchEvent(new Event('blur'));

        expect(keyboard.all.length).toBe(0);
    });

    itWithEffect('resets when visibility becomes hidden', () => {
        keydown('a');

        Object.defineProperty(document, 'visibilityState', {
            value: 'hidden',
            configurable: true
        });

        document.dispatchEvent(new Event('visibilitychange'));

        expect(keyboard.all.length).toBe(0);
    });

    itWithEffect('unregisters a binding', () => {
        const cb = vi.fn();
        const off = keyboard.on('a', cb);
        off();

        keydown('a');
        expect(cb).not.toHaveBeenCalled();
    });

    itWithEffect('normalizes combos correctly', () => {
        initReactivity();

        const cb = vi.fn();
        keyboard.on('SHIFT + Space', cb);

        keydown('Shift');
        keydown(' ');

        expect(cb).toHaveBeenCalledOnce();
    });
});
