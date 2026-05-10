import { Anatomy } from '../core/anatomy.js';
import { pipe } from '../core/pipe.js';
import {
    withAttr,
    withDataAttr,
    withDataState,
    withGetter,
    withHandler,
    withId,
    withPart
} from '../core/traits.js';
import type { Attrs } from '../core/types.js';
import { createBooleanState, type BooleanState, type BooleanStateOptions } from '../state/boolean-state.svelte.js';

export type DropdownItem<T extends string = string> = {
    id: T;
    label: string;
    disabled?: boolean;
    href?: string;
};

export type DropdownOptions<T extends string = string> = BooleanStateOptions & {
    items: DropdownItem<T>[];
    type?: 'menu' | 'listbox';
    placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
    onSelect?: (id: T) => void;
};

export type DropdownReturn<T extends string = string> = {
    trigger: Attrs;
    menu: Attrs;
    item: (id: T) => Attrs;
    state: BooleanState;
};

export function createDropdown<T extends string = string>(
    opts: DropdownOptions<T>
): DropdownReturn<T> {
    const state = createBooleanState(opts);
    const anatomy = new Anatomy('dropdown');
    const type = opts.type ?? 'menu';
    const itemMap = new Map(opts.items.map((it) => [it.id, it]));

    const enabledIds = opts.items.filter((i) => !i.disabled).map((i) => i.id);
    let focusedIdx = $state<number>(-1);

    function focusItem(idx: number): void {
        if (idx < 0 || idx >= enabledIds.length) return;
        focusedIdx = idx;
        setTimeout(() => {
            document.querySelector<HTMLElement>(`[data-dropdown-idx="${idx}"]`)?.focus();
        }, 0);
    }

    function onTriggerKeydown(e: Event): void {
        const ke = e as KeyboardEvent;
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(ke.key)) {
            ke.preventDefault();
            if (!state.isOpen) {
                state.open();
                setTimeout(() => focusItem(ke.key === 'ArrowUp' ? enabledIds.length - 1 : 0), 10);
            }
        }
        if (ke.key === 'Escape') state.close();
    }

    function onMenuKeydown(e: Event): void {
        const ke = e as KeyboardEvent;
        if (ke.key === 'ArrowDown') {
            ke.preventDefault();
            focusItem((focusedIdx + 1) % enabledIds.length);
        } else if (ke.key === 'ArrowUp') {
            ke.preventDefault();
            focusItem((focusedIdx - 1 + enabledIds.length) % enabledIds.length);
        } else if (ke.key === 'Home') {
            ke.preventDefault();
            focusItem(0);
        } else if (ke.key === 'End') {
            ke.preventDefault();
            focusItem(enabledIds.length - 1);
        } else if (ke.key === 'Escape' || ke.key === 'Tab') {
            state.close();
        }
    }

    function selectItem(id: T): void {
        const item = itemMap.get(id);
        if (!item || item.disabled) return;
        opts.onSelect?.(id);
        if (!item.href) state.close();
    }

    return {
        trigger: pipe(
            {},
            withPart('trigger'),
            withAttr('type', 'button'),
            withId(anatomy, 'trigger'),
            withAttr('aria-haspopup', type === 'menu' ? 'menu' : 'listbox'),
            withGetter('aria-expanded', () => state.isOpen),
            withGetter('aria-controls', () => (state.isOpen ? anatomy.id('menu') : undefined)),
            withHandler('onclick', () => {
                state.toggle();
                if (!state.isOpen) focusedIdx = -1;
            }),
            withHandler('onkeydown', onTriggerKeydown),
            withDataState(() => (state.isOpen ? 'open' : 'closed')),
            withGetter('data-placement', () => opts.placement ?? 'bottom-start')
        ),

        menu: pipe(
            {},
            withPart('menu'),
            withId(anatomy, 'menu'),
            withAttr('role', type === 'menu' ? 'menu' : 'listbox'),
            withGetter('aria-labelledby', () => anatomy.id('trigger')),
            withGetter('hidden', () => !state.isOpen),
            withHandler('onkeydown', onMenuKeydown),
            withDataState(() => (state.isOpen ? 'open' : 'closed')),
            withGetter('data-placement', () => opts.placement ?? 'bottom-start')
        ),

        item: (id: T) => {
            const item = itemMap.get(id);
            const itemIdx = enabledIds.indexOf(id);
            const isLink = !!item?.href;
            const role = type === 'menu' ? 'menuitem' : 'option';

            return pipe(
                {},
                withPart('item'),
                withAttr('role', role),
                withAttr('data-item', id),
                withAttr(isLink ? 'href' : 'type', isLink ? item!.href : 'button'),
                withGetter('aria-disabled', () => item?.disabled ?? false),
                withGetter('tabindex', () => (focusedIdx === itemIdx ? 0 : -1)),
                withAttr('data-dropdown-idx', itemIdx >= 0 ? itemIdx : undefined),
                withDataAttr('disabled', () => (item?.disabled ? 'true' : undefined)),
                withDataState(() => (item?.disabled ? 'disabled' : 'enabled')),
                withHandler('onclick', () => selectItem(id)),
                withHandler('onkeydown', (e: Event) => {
                    const ke = e as KeyboardEvent;
                    if (ke.key === 'Enter' || ke.key === ' ') {
                        ke.preventDefault();
                        selectItem(id);
                    }
                })
            );
        },

        state
    };
}
