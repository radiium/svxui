import { compose } from '../core/pipe.js';
import { withAttr, withGetter, withHandler } from '../core/traits.js';
import type { Trait } from '../core/types.js';

export type RovingContext = {
    items: string[];
    focused: string | null;
    setFocused: (id: string) => void;
    focusElement: (id: string) => void;
    onNavigate?: (id: string) => void;
};

export function createRovingContext(items: string[], onNavigate?: (id: string) => void): RovingContext {
    let focused = $state<string | null>(items[0] ?? null);

    function focusElement(id: string): void {
        setTimeout(() => {
            document.querySelector<HTMLElement>(`[data-roving-id="${id}"]`)?.focus();
        }, 0);
    }

    return {
        get items() {
            return items;
        },
        get focused() {
            return focused;
        },
        setFocused: (id) => {
            focused = id;
        },
        focusElement,
        onNavigate
    };
}

export function useRovingFocus(
    ctx: RovingContext,
    id: string,
    orientation: 'horizontal' | 'vertical' = 'horizontal'
): Trait {
    return compose(
        withGetter('tabindex', () => (ctx.focused === id ? 0 : -1)),
        withAttr('data-roving-id', id),
        withHandler('onkeydown', (e: Event) => {
            const ke = e as KeyboardEvent;
            const { items } = ctx;
            const idx = items.indexOf(id);
            const prev = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
            const next = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';

            if (ke.key === next) {
                ke.preventDefault();
                const nextId = items[(idx + 1) % items.length];
                ctx.setFocused(nextId);
                ctx.focusElement(nextId);
                ctx.onNavigate?.(nextId);
            } else if (ke.key === prev) {
                ke.preventDefault();
                const prevId = items[(idx - 1 + items.length) % items.length];
                ctx.setFocused(prevId);
                ctx.focusElement(prevId);
                ctx.onNavigate?.(prevId);
            } else if (ke.key === 'Home') {
                ke.preventDefault();
                ctx.setFocused(items[0]);
                ctx.focusElement(items[0]);
                ctx.onNavigate?.(items[0]);
            } else if (ke.key === 'End') {
                ke.preventDefault();
                const last = items[items.length - 1];
                ctx.setFocused(last);
                ctx.focusElement(last);
                ctx.onNavigate?.(last);
            }
        })
    );
}
