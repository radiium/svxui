import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keydown } from './keydown.svelte.js';

describe('keydown attachment', () => {
    let element: HTMLElement;
    let detach: void | (() => void) | undefined;

    beforeEach(() => {
        element = document.createElement('div');
        element.id = 'main-element';
        document.body.appendChild(element);
    });

    afterEach(() => {
        detach?.();
        if (element.parentNode) {
            document.body.removeChild(element);
        }
        vi.restoreAllMocks();
    });

    it('should attach to element and return a cleanup function', () => {
        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: 'Escape', onKeydown: onKeydownFn });
        detach = attachment(element);

        expect(detach).toBeTypeOf('function');
    });

    it('should trigger callback when the specified key is pressed', () => {
        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: 'Escape', onKeydown: onKeydownFn });
        detach = attachment(element);

        const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
        element.dispatchEvent(event);

        expect(onKeydownFn).toHaveBeenCalledTimes(1);
        expect(onKeydownFn).toHaveBeenCalledWith(event);
    });

    it('should not trigger callback when a different key is pressed', () => {
        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: 'Escape', onKeydown: onKeydownFn });
        detach = attachment(element);

        element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

        expect(onKeydownFn).not.toHaveBeenCalled();
    });

    it('should not trigger callback when enabled is false', () => {
        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: 'Escape', onKeydown: onKeydownFn, enabled: false });
        detach = attachment(element);

        element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

        expect(onKeydownFn).not.toHaveBeenCalled();
    });

    it('should support an array of keys', () => {
        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: ['Escape', 'Enter'], onKeydown: onKeydownFn });
        detach = attachment(element);

        element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

        expect(onKeydownFn).toHaveBeenCalledTimes(2);
    });

    it('should not trigger for keys not in the array', () => {
        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: ['Escape', 'Enter'], onKeydown: onKeydownFn });
        detach = attachment(element);

        element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));

        expect(onKeydownFn).not.toHaveBeenCalled();
    });

    it('should cleanup event listener on detach', () => {
        const onKeydownFn = vi.fn();
        const removeEventListenerSpy = vi.spyOn(element, 'removeEventListener');

        const attachment = keydown({ key: 'Escape', onKeydown: onKeydownFn });
        detach = attachment(element);

        detach?.();

        expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    });

    it('should not trigger after detach', () => {
        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: 'Escape', onKeydown: onKeydownFn });
        detach = attachment(element);

        detach?.();

        element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

        expect(onKeydownFn).not.toHaveBeenCalled();
    });

    it('should use a custom eventTarget when provided', () => {
        const customTarget = document.createElement('div');
        document.body.appendChild(customTarget);

        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: 'Escape', onKeydown: onKeydownFn, eventTarget: customTarget });
        detach = attachment(element);

        // Event on custom target should trigger
        customTarget.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(onKeydownFn).toHaveBeenCalledTimes(1);

        // Event on bound element should not trigger (listener is on customTarget)
        element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(onKeydownFn).toHaveBeenCalledTimes(1);

        document.body.removeChild(customTarget);
    });

    it('should cleanup custom eventTarget listener on detach', () => {
        const customTarget = document.createElement('div');
        document.body.appendChild(customTarget);

        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: 'Escape', onKeydown: onKeydownFn, eventTarget: customTarget });
        detach = attachment(element);

        detach?.();

        customTarget.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(onKeydownFn).not.toHaveBeenCalled();

        document.body.removeChild(customTarget);
    });

    it('should handle multiple key presses in sequence', () => {
        const onKeydownFn = vi.fn();
        const attachment = keydown({ key: 'Enter', onKeydown: onKeydownFn });
        detach = attachment(element);

        for (let i = 0; i < 5; i++) {
            element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        }

        expect(onKeydownFn).toHaveBeenCalledTimes(5);
    });

    it('should use document as eventTarget when document is passed', () => {
        const onKeydownFn = vi.fn();
        const addEventListenerSpy = vi.spyOn(document, 'addEventListener');

        const attachment = keydown({ key: 'Escape', onKeydown: onKeydownFn, eventTarget: document });
        detach = attachment(element);

        expect(addEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    });
});
