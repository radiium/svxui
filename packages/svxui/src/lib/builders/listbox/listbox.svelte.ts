import { rovingFocus } from '$lib/attachments/roving-focus/roving-focus.svelte.js';
import { SelectionState } from '$lib/utilities/selection-state/selection-state.svelte.js';
import type { SelectionStateValue } from '$lib/utilities/selection-state/types.js';
import { Anatomy } from '$lib/internals/anatomy.svelte.js';
import { combineAttachments } from '$lib/utilities/combine-attachments/index.js';
import type { ListboxOptions, ListboxReturn } from './types.js';

export function useListbox<Multiple extends boolean>(
    opts: ListboxOptions<Multiple> = {}
): ListboxReturn<Multiple> {
    const anatomy = new Anatomy('listbox', ['root', 'item']);
    const rootPart = anatomy.parts.root();

    const multiple = $derived(opts.multiple ?? (false as Multiple));
    const disabled = $derived(opts.disabled ?? false);
    const orientation = $derived(opts.orientation ?? 'vertical');
    const loop = $derived(opts.loop ?? true);

    const selection = new SelectionState<string | number, Multiple>({
        default: opts.defaultValue,
        get multiple() {
            return multiple;
        },
        get onChange() {
            return opts.onValueChange;
        },
        ...('value' in opts && {
            get: () => opts.value,
            set: (next) => (opts.value = next)
        })
    });

    function isSelected(value: string | number): boolean {
        return selection.has(value);
    }

    function select(value: string | number): void {
        if (disabled) return;
        selection.select(value);
    }

    function deselect(value: string | number): void {
        if (disabled) return;
        selection.deselect(value);
    }

    function toggle(value: string | number): void {
        if (disabled) return;
        selection.toggle(value);
    }

    const activateOnFocus = $derived(opts.activateOnFocus ?? false);

    const rootAttachments = $derived(
        combineAttachments(
            rootPart.attachRef,
            rovingFocus({
                target: `[${anatomy.parts.item().dataAttr}]`,
                loop,
                orientation,
                activateOnFocus
            })
        )
    );

    return {
        get value() {
            return selection.value;
        },
        set value(next: SelectionStateValue<string | number, Multiple>) {
            selection.value = next;
        },
        get disabled() {
            return disabled;
        },
        get multiple() {
            return multiple;
        },
        get orientation() {
            return orientation;
        },
        get loop() {
            return loop;
        },
        get activateOnFocus() {
            return activateOnFocus;
        },
        isSelected,
        select,
        deselect,
        toggle,

        get root() {
            return {
                [rootPart.dataAttr]: '',
                [rootPart.attachKey]: rootAttachments,
                role: 'listbox' as const,
                'aria-multiselectable': multiple || undefined,
                'data-orientation': orientation,
                'data-disabled': disabled ? '' : undefined
            };
        },

        item(value: string | number, itemOpts: { disabled?: boolean } = {}) {
            const itemPart = anatomy.parts.item(value);

            return {
                [itemPart.dataAttr]: '',
                [itemPart.attachKey]: itemPart.attachRef,
                tabindex: 0,
                role: 'option' as const,
                'aria-selected': isSelected(value),
                'aria-disabled': disabled || (itemOpts.disabled ?? false) ? true : undefined,
                'data-state': isSelected(value) ? 'selected' : 'unselected',
                'data-orientation': orientation,
                'data-disabled': disabled || (itemOpts.disabled ?? false) ? '' : undefined,
                disabled: disabled || (itemOpts.disabled ?? false),
                onclick: (e: MouseEvent) => {
                    if (disabled || (itemOpts.disabled ?? false)) return;
                    if (e.button !== 0) {
                        e.preventDefault();
                        return;
                    }
                    toggle(value);
                }
            };
        }
    };
}
