import { SelectionState } from '$lib/utilities/selection-state/selection-state.svelte.js';
import type { SelectionStateValue } from '$lib/utilities/selection-state/types.js';
import { Anatomy } from '../shared/anatomy.svelte.js';
import type { AccordionOptions, AccordionReturn } from './types.js';

export function useAccordion<Multiple extends boolean>(
    opts: AccordionOptions<Multiple> = {}
): AccordionReturn<Multiple> {
    const anatomy = new Anatomy('accordion', ['root', 'item', 'trigger', 'content']);
    const rootPart = anatomy.parts.root();

    const multiple = $derived(opts.multiple ?? (false as Multiple));
    const disabled = $derived(opts.disabled ?? false);
    const orientation = $derived(opts.orientation ?? 'vertical');
    const loop = $derived(opts.loop ?? true);
    const collapsible = $derived(opts.collapsible ?? false);

    const selection = new SelectionState<string, Multiple>({
        ...('value' in opts && {
            get value() {
                return opts.value;
            },
            set value(newValue) {
                opts.value = newValue;
            }
        }),
        defaultValue: opts.defaultValue,
        get multiple() {
            return multiple;
        },
        get onValueChange() {
            return opts.onValueChange;
        }
    });

    function isExpanded(value: string): boolean {
        return selection.has(value);
    }

    function toggle(value: string): void {
        console.log('toggle', value, isExpanded(value) && !multiple && !collapsible);
        if (disabled) return;
        if (isExpanded(value) && !multiple && !collapsible) return;
        selection.toggle(value);
    }

    function expand(value: string): void {
        if (disabled) return;
        selection.select(value);
    }

    function collapse(value: string): void {
        if (disabled) return;
        if (!multiple && !collapsible && isExpanded(value)) return;
        selection.deselect(value);
    }

    return {
        // State
        get value() {
            return selection.value;
        },
        set value(next: SelectionStateValue<string, Multiple>) {
            selection.value = next;
        },
        get multiple() {
            return multiple;
        },
        get disabled() {
            return disabled;
        },
        get orientation() {
            return orientation;
        },
        get loop() {
            return loop;
        },
        get collapsible() {
            return collapsible;
        },
        isExpanded,
        toggle,
        expand,
        collapse,
        // Anatomy
        get root() {
            return {
                [rootPart.dataAttr]: '',
                [rootPart.attachKey]: rootPart.attachRef,
                'data-orientation': orientation,
                'data-disabled': disabled ? '' : undefined
            };
        },

        item: (value: string, opts: { disabled?: boolean } = {}) => {
            const itemPart = anatomy.parts.item(value as string);
            const triggerPart = anatomy.parts.trigger(value as string);
            const contentPart = anatomy.parts.content(value as string);

            const expanded = $derived(isExpanded(value));
            const itemDisabled = $derived(disabled || (opts.disabled ?? false));

            const item = $derived({
                [itemPart.dataAttr]: '',
                'data-state': expanded ? 'open' : 'closed',
                'data-disabled': disabled ? '' : undefined
            });
            const trigger = $derived({
                [triggerPart.dataAttr]: '',
                [triggerPart.attachKey]: triggerPart.attachRef,
                type: 'button' as const,
                'aria-expanded': expanded,
                'aria-controls': contentPart.id,
                'aria-disabled': itemDisabled ? true : undefined,
                'data-state': expanded ? 'open' : 'closed',
                'data-disabled': itemDisabled ? '' : undefined,
                disabled: itemDisabled,
                onclick: () => {
                    if (itemDisabled) return;
                    toggle(value);
                }
            });
            const content = $derived({
                [contentPart.dataAttr]: '',
                [contentPart.attachKey]: contentPart.attachRef,
                role: 'region' as const,
                'aria-labelledby': triggerPart.id,
                'data-state': expanded ? 'open' : 'closed',
                'data-disabled': itemDisabled ? '' : undefined
            });

            return {
                get expanded() {
                    return expanded;
                },
                get disabled() {
                    return itemDisabled;
                },
                get item() {
                    return item;
                },
                get trigger() {
                    return trigger;
                },
                get content() {
                    return content;
                }
            };
        }
    };
}
