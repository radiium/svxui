import { Anatomy } from '../core/anatomy.js';
import { pipe } from '../core/pipe.js';
import {
    withAriaControls,
    withAriaLabelledBy,
    withAttr,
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

export type TabsOptions<T extends string = string> = Omit<SharedStateOptions<T>, 'mode'> & {
    items: T[];
    orientation?: 'horizontal' | 'vertical';
    activationMode?: 'automatic' | 'manual';
};

export type TabsReturn<T extends string = string> = {
    root: Attrs;
    list: Attrs;
    trigger: (id: T) => Attrs;
    panel: (id: T) => Attrs;
    state: SharedState<T>;
};

export function createTabs<T extends string = string>(opts: TabsOptions<T>): TabsReturn<T> {
    const state = createSharedState<T>({ ...opts, mode: 'single' });
    const onNavigate = (opts.activationMode ?? 'automatic') === 'automatic'
        ? (id: string) => state.select(id as T)
        : undefined;
    const roving = createRovingContext(opts.items, onNavigate);
    const anatomy = new Anatomy('tabs');

    return {
        root: pipe(
            {},
            withPart('root'),
            withId(anatomy, 'root'),
            withGetter('data-orientation', () => opts.orientation ?? 'horizontal')
        ),

        list: pipe(
            {},
            withPart('list'),
            withAttr('role', 'tablist'),
            withId(anatomy, 'list'),
            withGetter('aria-orientation', () => opts.orientation ?? 'horizontal')
        ),

        trigger: (id: T) =>
            pipe(
                {},
                withPart('trigger'),
                withAttr('role', 'tab'),
                withAttr('data-item', id),
                withId(anatomy, 'trigger', id),
                withAriaControls(anatomy, 'panel', id),
                withGetter('aria-selected', () => state.isActive(id)),
                withHandler('onclick', () => state.select(id)),
                withDataState(() => (state.isActive(id) ? 'active' : 'inactive')),
                useRovingFocus(roving, id, opts.orientation ?? 'horizontal')
            ),

        panel: (id: T) =>
            pipe(
                {},
                withPart('panel'),
                withAttr('role', 'tabpanel'),
                withAttr('tabindex', 0),
                withAttr('data-item', id),
                withId(anatomy, 'panel', id),
                withAriaLabelledBy(anatomy, 'trigger', id),
                withGetter('hidden', () => !state.isActive(id)),
                withDataState(() => (state.isActive(id) ? 'active' : 'inactive'))
            ),

        state
    };
}
