import type { Attachment } from 'svelte/attachments';
import type { KeydownOptions } from './types.js';

/**
 * Listens for keydown events on a bound element (or a custom target) and triggers a callback when the specified key(s) are pressed.
 */
export function keydown(options: KeydownOptions): Attachment<HTMLElement> {
    return (node: HTMLElement) => {
        const { key, onKeydown, enabled = true, eventTarget } = options;

        if (!enabled) return;

        const keys = Array.isArray(key) ? key : [key];
        const target: EventTarget = eventTarget ?? node;

        function onKeydownHandler(event: Event) {
            const keyboardEvent = event as KeyboardEvent;
            if (keys.includes(keyboardEvent.key)) {
                onKeydown(keyboardEvent);
            }
        }

        target.addEventListener('keydown', onKeydownHandler);

        return () => {
            target.removeEventListener('keydown', onKeydownHandler);
        };
    };
}
