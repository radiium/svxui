import { rovingFocus } from '$lib/attachments/roving-focus/roving-focus.svelte.js';
import { SelectionState } from '$lib/utilities/selection-state/selection-state.svelte.js';
import type { SelectionStateValue } from '$lib/utilities/selection-state/types.js';
import { Anatomy } from '../shared/anatomy.svelte.js';
import { combineAttachments } from '../shared/combine-attachment.js';
import type { ToggleGroupOptions, ToggleGroupReturn } from './types.js';

export function useToggleGroup(opts: ToggleGroupOptions = {}): ToggleGroupReturn {
    const anatomy = new Anatomy('toggle-group', ['root', 'item']);
    const rootPart = anatomy.parts.root();

    const disabled = $derived(opts.disabled ?? false);
    const type = $derived(opts.type ?? 'single');
    const orientation = $derived(opts.orientation ?? 'horizontal');
    const loop = $derived(opts.loop ?? true);
    const rovingocus = $derived(opts.rovingFocus ?? true);

    const selection = new SelectionState<string, boolean>({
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
            return type === 'multiple';
        },
        get onValueChange() {
            return opts.onValueChange as (newValue: SelectionStateValue<string, boolean>) => void;
        }
    });

    function isPressed(value: string): boolean {
        return selection.has(value);
    }

    function press(value: string): void {
        if (disabled) return;
        selection.select(value);
    }

    function unpress(value: string): void {
        if (disabled) return;
        selection.deselect(value);
    }

    function toggle(value: string): void {
        if (disabled) return;
        selection.toggle(value);
    }

    return {
        // State
        get value() {
            return selection.value;
        },
        set value(next: SelectionStateValue<string, boolean>) {
            selection.value = next;
        },
        get disabled() {
            return disabled;
        },
        get type() {
            return type;
        },
        get orientation() {
            return orientation;
        },
        get loop() {
            return loop;
        },
        get rovingFocus() {
            return rovingocus;
        },
        isPressed,
        press,
        unpress,
        toggle,

        // Anatomy
        get root() {
            return {
                [rootPart.dataAttr]: '',
                [rootPart.attachKey]: combineAttachments(
                    rootPart.attachRef,
                    rovingocus
                        ? rovingFocus({
                              target: `[${anatomy.parts.item().dataAttr}]`,
                              loop,
                              orientation
                          })
                        : null
                ),
                role: 'group' as const,
                'data-orientation': orientation,
                'data-type': type,
                'data-disabled': disabled ? '' : undefined
            };
        },

        item(value: string, opts: { disabled?: boolean } = {}) {
            const itemPart = anatomy.parts.item(value);

            const pressed = $derived(isPressed(value));
            const itemDisabled = $derived(disabled || (opts.disabled ?? false));

            return {
                [itemPart.dataAttr]: '',
                [itemPart.attachKey]: itemPart.attachRef,
                type: 'button' as const,
                'aria-pressed': pressed,
                'data-state': pressed ? 'on' : 'off',
                'data-disabled': itemDisabled ? '' : undefined,
                disabled: itemDisabled,
                onclick: (e: MouseEvent) => {
                    if (itemDisabled) return;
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
