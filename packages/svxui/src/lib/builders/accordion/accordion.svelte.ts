import { SelectionState } from '$lib/utilities/selection-state/selection-state.svelte.js';
import type { SelectionStateOptions, SelectionStateValue } from '$lib/utilities/selection-state/types.js';
import { Anatomy } from '$lib/internals/anatomy.svelte.js';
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

    const selOpts: SelectionStateOptions<string, Multiple> = {
        default: opts.defaultValue,
        get multiple() {
            return multiple;
        },
        get onChange() {
            return opts.onValueChange;
        }
    };
    if ('value' in opts) {
        Object.defineProperty(selOpts, 'value', {
            get: () => opts.value,
            set: (next: SelectionStateValue<string, Multiple>) => {
                opts.value = next;
            },
            enumerable: true
        });
    }
    const selection = new SelectionState<string, Multiple>(selOpts);

    function isExpanded(value: string): boolean {
        return selection.has(value);
    }

    function toggle(value: string): void {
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
        get value() {
            return selection.current;
        },
        set value(next: SelectionStateValue<string, Multiple>) {
            selection.current = next;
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

        get root() {
            return {
                [rootPart.dataAttr]: '',
                [rootPart.attachKey]: rootPart.attachRef,
                'data-orientation': orientation,
                'data-disabled': disabled ? '' : undefined
            };
        },

        item: (value: string, itemOpts: { disabled?: boolean } = {}) => {
            const itemPart = anatomy.parts.item(value);
            const triggerPart = anatomy.parts.trigger(value);
            const contentPart = anatomy.parts.content(value);

            return {
                get expanded() {
                    return isExpanded(value);
                },
                get disabled() {
                    return disabled || (itemOpts.disabled ?? false);
                },
                get item() {
                    return {
                        [itemPart.dataAttr]: '',
                        'data-state': isExpanded(value) ? 'open' : 'closed',
                        'data-disabled': disabled || (itemOpts.disabled ?? false) ? '' : undefined
                    };
                },
                get trigger() {
                    const itemDisabled = disabled || (itemOpts.disabled ?? false);
                    return {
                        [triggerPart.dataAttr]: '',
                        [triggerPart.attachKey]: triggerPart.attachRef,
                        type: 'button' as const,
                        'aria-expanded': isExpanded(value),
                        'aria-controls': contentPart.id,
                        'aria-disabled': itemDisabled ? true : undefined,
                        'data-state': isExpanded(value) ? 'open' : 'closed',
                        'data-disabled': itemDisabled ? '' : undefined,
                        disabled: itemDisabled,
                        onclick: () => {
                            if (itemDisabled) return;
                            toggle(value);
                        }
                    };
                },
                get content() {
                    const itemDisabled = disabled || (itemOpts.disabled ?? false);
                    return {
                        [contentPart.dataAttr]: '',
                        [contentPart.attachKey]: contentPart.attachRef,
                        role: 'region' as const,
                        'aria-labelledby': triggerPart.id,
                        'data-state': isExpanded(value) ? 'open' : 'closed',
                        'data-disabled': itemDisabled ? '' : undefined
                    };
                }
            };
        }
    };
}
