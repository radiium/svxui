import { flushSync } from 'svelte';
import { beforeEach, describe, vi } from 'vitest';
import { expect } from 'vitest';
import { itWithEffect } from '../../../tests/util.svelte.js';
import { useFloating } from './use-floating.svelte.js';

vi.mock('@floating-ui/dom', () => ({
    computePosition: vi.fn().mockResolvedValue({
        x: 10,
        y: 20,
        placement: 'bottom-start',
        strategy: 'absolute',
        middlewareData: {}
    }),
    autoUpdate: vi.fn(() => vi.fn())
}));

import { autoUpdate, computePosition } from '@floating-ui/dom';

describe('useFloating', () => {
    let referenceEl: HTMLElement;
    let floatingEl: HTMLElement;

    beforeEach(() => {
        referenceEl = document.createElement('div');
        floatingEl = document.createElement('div');
        vi.clearAllMocks();
        vi.mocked(computePosition).mockResolvedValue({
            x: 10,
            y: 20,
            placement: 'bottom-start',
            strategy: 'absolute',
            middlewareData: {}
        });
        vi.mocked(autoUpdate).mockReturnValue(vi.fn());
    });

    describe('API shape', () => {
        itWithEffect('returns all expected properties', () => {
            const f = useFloating();
            expect(f).toHaveProperty('state');
            expect(f).toHaveProperty('style');
            expect(f).toHaveProperty('styleObject');
            expect(f).toHaveProperty('update');
            expect(f).toHaveProperty('reference');
            expect(f).toHaveProperty('floating');
            expect(f).toHaveProperty('attachReference');
            expect(f).toHaveProperty('attachFloating');
        });

        itWithEffect('initializes with undefined state and no style', () => {
            const f = useFloating();
            expect(f.state).toBeUndefined();
            expect(f.styleObject).toEqual({});
            expect(f.style).toBeUndefined();
        });
    });

    describe('attachReference()', () => {
        itWithEffect('binds the reference element', () => {
            const f = useFloating();
            f.attachReference(referenceEl);
            expect(f.reference).toBe(referenceEl);
        });

        itWithEffect('clears the reference element on cleanup', () => {
            const f = useFloating();
            const cleanup = f.attachReference(referenceEl);
            cleanup();
            expect(f.reference).toBeUndefined();
        });
    });

    describe('attachFloating()', () => {
        itWithEffect('binds the floating element', () => {
            const f = useFloating();
            f.attachFloating(floatingEl);
            expect(f.floating).toBe(floatingEl);
        });

        itWithEffect('clears the floating element on cleanup', () => {
            const f = useFloating();
            const cleanup = f.attachFloating(floatingEl);
            cleanup();
            expect(f.floating).toBeUndefined();
        });
    });

    describe('reference / floating setters', () => {
        itWithEffect('can be assigned directly', () => {
            const f = useFloating();
            f.reference = referenceEl;
            f.floating = floatingEl;
            expect(f.reference).toBe(referenceEl);
            expect(f.floating).toBe(floatingEl);
        });
    });

    describe('update()', () => {
        itWithEffect('does nothing when an element is missing', async () => {
            const f = useFloating({ autoUpdate: false });
            f.reference = referenceEl;
            await f.update();
            expect(computePosition).not.toHaveBeenCalled();
        });

        itWithEffect('calls computePosition when both elements are set', async () => {
            const f = useFloating({ autoUpdate: false });
            f.reference = referenceEl;
            f.floating = floatingEl;
            await f.update();
            expect(computePosition).toHaveBeenCalledWith(referenceEl, floatingEl, expect.any(Object));
        });

        itWithEffect('populates state with parsed side and alignment', async () => {
            const f = useFloating({ autoUpdate: false });
            f.reference = referenceEl;
            f.floating = floatingEl;
            await f.update();
            expect(f.state?.x).toBe(10);
            expect(f.state?.y).toBe(20);
            expect(f.state?.side).toBe('bottom');
            expect(f.state?.alignment).toBe('start');
        });

        itWithEffect('generates a style string after update', async () => {
            const f = useFloating({ autoUpdate: false });
            f.reference = referenceEl;
            f.floating = floatingEl;
            await f.update();
            expect(f.style).toContain('position: absolute');
            expect(f.style).toContain('pointer-events: auto');
        });

        itWithEffect('generates a styleObject after update', async () => {
            const f = useFloating({ autoUpdate: false });
            f.reference = referenceEl;
            f.floating = floatingEl;
            await f.update();
            expect(f.styleObject).toMatchObject({
                position: 'absolute',
                'pointer-events': 'auto'
            });
        });
    });

    describe('autoUpdate option', () => {
        itWithEffect('calls autoUpdate when both elements are set', () => {
            const f = useFloating({ autoUpdate: true });
            f.reference = referenceEl;
            f.floating = floatingEl;
            flushSync();
            expect(autoUpdate).toHaveBeenCalledWith(referenceEl, floatingEl, expect.any(Function));
        });

        itWithEffect('does not call autoUpdate when autoUpdate is false', () => {
            const f = useFloating({ autoUpdate: false });
            f.reference = referenceEl;
            f.floating = floatingEl;
            flushSync();
            expect(autoUpdate).not.toHaveBeenCalled();
        });
    });

    describe('transform option', () => {
        itWithEffect('uses transform positioning when transform option is true', async () => {
            const f = useFloating({ autoUpdate: false, transform: true });
            f.reference = referenceEl;
            f.floating = floatingEl;
            await f.update();
            expect(f.styleObject).toMatchObject({
                top: '0',
                left: '0',
                transform: expect.stringContaining('translate')
            });
        });

        itWithEffect('uses top/left positioning by default', async () => {
            const f = useFloating({ autoUpdate: false });
            f.reference = referenceEl;
            f.floating = floatingEl;
            await f.update();
            expect(f.styleObject).toHaveProperty('top');
            expect(f.styleObject).toHaveProperty('left');
            expect(f.styleObject).not.toHaveProperty('transform');
        });
    });
});
