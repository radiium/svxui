import type { Attachment } from 'svelte/attachments';
import { createAttachmentKey } from 'svelte/attachments';
import type { Attrs, Trait } from './types.js';

export type AttachmentKey = ReturnType<typeof createAttachmentKey>;
export { createAttachmentKey };

interface AnatomyLike {
    id(part: string, key?: unknown): string;
}

// Preserves getter descriptors instead of calling them (unlike `{ ...attrs }`).
function clone(attrs: Attrs): Attrs {
    return Object.defineProperties({}, Object.getOwnPropertyDescriptors(attrs)) as Attrs;
}

export function withAttr(key: string, value: unknown): Trait {
    return (attrs) => {
        const next = clone(attrs);
        (next as Record<string, unknown>)[key] = value;
        return next;
    };
}

export function withGetter(key: string, fn: () => unknown): Trait {
    return (attrs) => {
        const next = clone(attrs);
        Object.defineProperty(next, key, {
            get: fn,
            enumerable: true,
            configurable: true
        });
        return next;
    };
}

export function withHandler(key: string, fn: (e: Event) => void): Trait {
    return (attrs) => {
        const next = clone(attrs);
        (next as Record<string, unknown>)[key] = fn;
        return next;
    };
}

export function withPart(name: string): Trait {
    return withAttr('data-part', name);
}

export function withDataState(fn: () => string): Trait {
    return withGetter('data-state', fn);
}

export function withDataAttr(key: string, fn: () => string | boolean | undefined): Trait {
    return withGetter(`data-${key}`, fn);
}

export function withAttachment<T extends HTMLElement = HTMLElement>(
    key: AttachmentKey,
    attachment: Attachment<T>
): Trait {
    return (attrs: Attrs) => {
        const next = clone(attrs);
        Object.defineProperty(next, key, {
            value: attachment,
            enumerable: true,
            configurable: true
        });
        return next;
    };
}

export function withId(anatomy: AnatomyLike, part: string, key?: unknown): Trait {
    return withAttr('id', anatomy.id(part, key));
}

export function withAriaControls(anatomy: AnatomyLike, targetPart: string, key?: unknown): Trait {
    return withGetter('aria-controls', () => anatomy.id(targetPart, key));
}

export function withAriaLabelledBy(
    anatomy: AnatomyLike,
    targetPart: string,
    key?: unknown
): Trait {
    return withGetter('aria-labelledby', () => anatomy.id(targetPart, key));
}
