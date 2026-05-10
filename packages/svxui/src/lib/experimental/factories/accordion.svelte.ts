import { Anatomy } from '../core/anatomy.js';
import { pipe } from '../core/pipe.js';
import {
    withAriaControls,
    withAriaLabelledBy,
    withAttr,
    withDataAttr,
    withDataState,
    withGetter,
    withHandler,
    withId,
    withPart
} from '../core/traits.js';
import type { Attrs } from '../core/types.js';
import { createRovingContext, useRovingFocus } from '../behaviors/roving-focus.svelte.js';
import {
    createSharedState,
    type SharedState,
    type SharedStateOptions
} from '../state/selection-state.svelte.js';

export type AccordionOptions<T extends string = string> = SharedStateOptions<T> & {
    items: T[];
    orientation?: 'horizontal' | 'vertical';
    collapsible?: boolean;
    disabled?: boolean | T[];
};

export type AccordionReturn<T extends string = string> = {
    root: Attrs;
    trigger: (id: T) => Attrs;
    panel: (id: T) => Attrs;
    state: SharedState<T>;
};

export function createAccordion<T extends string = string>(
    opts: AccordionOptions<T>
): AccordionReturn<T> {
    const state = createSharedState<T>(opts);
    const roving = createRovingContext(opts.items);
    const anatomy = new Anatomy('accordion');

    const isDisabled = (id: T): boolean => {
        if (opts.disabled === true) return true;
        if (Array.isArray(opts.disabled)) return opts.disabled.includes(id);
        return false;
    };

    return {
        root: pipe(
            {},
            withPart('root'),
            withId(anatomy, 'root'),
            withGetter('data-orientation', () => opts.orientation ?? 'vertical')
        ),

        trigger: (id: T) =>
            pipe(
                {},
                withPart('trigger'),
                withAttr('type', 'button'),
                withAttr('data-item', id),
                withId(anatomy, 'trigger', id),
                withAriaControls(anatomy, 'panel', id),
                withGetter('disabled', () => isDisabled(id) || undefined),
                withGetter('aria-disabled', () => isDisabled(id) || undefined),
                withGetter('aria-expanded', () => state.isActive(id)),
                withHandler('onclick', () => {
                    if (opts.collapsible === false && state.isActive(id)) return;
                    state.toggle(id);
                }),
                withDataState(() => (state.isActive(id) ? 'open' : 'closed')),
                useRovingFocus(roving, id, opts.orientation ?? 'vertical'),
                withDataAttr('disabled', () => isDisabled(id) || undefined)
            ),

        panel: (id: T) =>
            pipe(
                {},
                withPart('panel'),
                withAttr('role', 'region'),
                withAttr('data-item', id),
                withId(anatomy, 'panel', id),
                withAriaLabelledBy(anatomy, 'trigger', id),
                withGetter('hidden', () => !state.isActive(id)),
                withDataState(() => (state.isActive(id) ? 'open' : 'closed'))
            ),

        state
    };
}
