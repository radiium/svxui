import { pipe } from '../core/pipe.js';
import {
    withAttr,
    withDataAttr,
    withDataState,
    withGetter,
    withHandler,
    withPart
} from '../core/traits.js';
import type { Attrs } from '../core/types.js';
import { createBooleanState, type BooleanState, type BooleanStateOptions } from '../state/boolean-state.svelte.js';

export type ToggleOptions = BooleanStateOptions & {
    label?: string;
    disabled?: boolean;
    variant?: 'button' | 'switch';
};

export type ToggleReturn = {
    root: Attrs;
    state: BooleanState;
};

export function createToggle(opts: ToggleOptions = {}): ToggleReturn {
    const state = createBooleanState(opts);
    const variant = opts.variant ?? 'button';

    function onKeydown(e: Event): void {
        const ke = e as KeyboardEvent;
        if (ke.key === 'Enter' || ke.key === ' ') {
            ke.preventDefault();
            if (!opts.disabled) state.toggle();
        }
    }

    return {
        root: pipe(
            {},
            withPart('root'),
            withAttr('type', 'button'),
            withAttr('role', variant === 'switch' ? 'switch' : 'button'),
            withGetter('data-variant', () => opts.variant ?? 'button'),
            ...(opts.label ? [withAttr('aria-label', opts.label)] : []),
            ...(variant === 'button'
                ? [withGetter('aria-pressed', () => state.isOpen)]
                : [withGetter('aria-checked', () => state.isOpen)]),
            withGetter('disabled', () => opts.disabled || undefined),
            withGetter('aria-disabled', () => opts.disabled || undefined),
            withDataState(() => (state.isOpen ? 'on' : 'off')),
            withDataAttr('disabled', () => (opts.disabled ? 'true' : undefined)),
            withHandler('onclick', () => {
                if (!opts.disabled) state.toggle();
            }),
            withHandler('onkeydown', onKeydown)
        ),

        state
    };
}
