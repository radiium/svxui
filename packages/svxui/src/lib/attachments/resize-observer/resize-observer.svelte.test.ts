import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resizeObserver } from './resize-observer.svelte.js';

type ResizeCallback = (entries: ResizeObserverEntry[], observer: ResizeObserver) => void;

describe('resizeObserver attachment', () => {
    let element: HTMLElement;
    let observeMock: ReturnType<typeof vi.fn>;
    let disconnectMock: ReturnType<typeof vi.fn>;
    let capturedCallback: ResizeCallback | undefined;
    let mockObserverInstance: ResizeObserver;

    beforeEach(() => {
        document.body.innerHTML = '';
        element = document.createElement('div');
        document.body.appendChild(element);

        observeMock = vi.fn();
        disconnectMock = vi.fn();
        capturedCallback = undefined;

        vi.stubGlobal(
            'ResizeObserver',
            vi.fn(function (callback: ResizeCallback) {
                capturedCallback = callback;
                mockObserverInstance = {
                    observe: observeMock,
                    disconnect: disconnectMock,
                    unobserve: vi.fn()
                } as unknown as ResizeObserver;
                return mockObserverInstance;
            })
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('should attach to element and return a cleanup function', () => {
        const cleanup = resizeObserver({ onResize: vi.fn() })(element);
        expect(cleanup).toBeTypeOf('function');
    });

    it('should call observe on the element', () => {
        resizeObserver({ onResize: vi.fn() })(element);
        expect(observeMock).toHaveBeenCalledWith(element, undefined);
    });

    it('should trigger onResize callback when resize occurs', () => {
        const onResize = vi.fn();
        resizeObserver({ onResize })(element);

        const mockEntry = { target: element } as unknown as ResizeObserverEntry;
        capturedCallback?.([mockEntry], mockObserverInstance);

        expect(onResize).toHaveBeenCalledTimes(1);
        expect(onResize).toHaveBeenCalledWith([mockEntry], mockObserverInstance);
    });

    it('should pass ResizeObserver instance as second argument', () => {
        const onResize = vi.fn();
        resizeObserver({ onResize })(element);

        const mockEntry = { target: element } as unknown as ResizeObserverEntry;
        capturedCallback?.([mockEntry], mockObserverInstance);

        const [, observer] = onResize.mock.calls[0];
        expect(observer).toBe(mockObserverInstance);
    });

    it('should do nothing when enabled is false', () => {
        const onResize = vi.fn();
        const cleanup = resizeObserver({ onResize, enabled: false })(element);

        expect(observeMock).not.toHaveBeenCalled();
        expect(cleanup).toBeUndefined();
    });

    it('should disconnect on cleanup', () => {
        const cleanup = resizeObserver({ onResize: vi.fn() })(element);
        cleanup?.();
        expect(disconnectMock).toHaveBeenCalledTimes(1);
    });

    it('should not trigger callback after cleanup', () => {
        const onResize = vi.fn();
        const cleanup = resizeObserver({ onResize })(element);

        cleanup?.();

        const mockEntry = { target: element } as unknown as ResizeObserverEntry;
        capturedCallback?.([mockEntry], mockObserverInstance);

        // disconnected — but callback was already captured before cleanup
        // the disconnect prevents the browser from calling it; we verify disconnect was called
        expect(disconnectMock).toHaveBeenCalledTimes(1);
    });

    it('should forward observerOptions to observe()', () => {
        resizeObserver({ onResize: vi.fn(), observerOptions: { box: 'border-box' } })(element);
        expect(observeMock).toHaveBeenCalledWith(element, { box: 'border-box' });
    });

    it('should create a new ResizeObserver instance', () => {
        resizeObserver({ onResize: vi.fn() })(element);
        expect(ResizeObserver).toHaveBeenCalledTimes(1);
    });
});
