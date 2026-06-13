import { rovingFocus } from '$lib/attachments/roving-focus/roving-focus.svelte.js';
import { SelectionState } from '$lib/utilities/selection-state/selection-state.svelte.js';
import type { SelectionStateOptions, SelectionStateValue } from '$lib/utilities/selection-state/types.js';
import { Anatomy } from '$lib/internals/anatomy.svelte.js';
import { combineAttachments } from '$lib/utilities/combine-attachments/index.js';
import type { ToggleGroupOptions, ToggleGroupReturn } from './types.js';

export function useToggleGroup<Multiple extends boolean>(
    opts: ToggleGroupOptions<Multiple> = {}
): ToggleGroupReturn<Multiple> {
    const anatomy = new Anatomy('toggle-group', ['root', 'item']);
    const rootPart = anatomy.parts.root();

    const multiple = $derived(opts.multiple ?? (false as Multiple));
    const disabled = $derived(opts.disabled ?? false);
    const orientation = $derived(opts.orientation ?? 'horizontal');
    const loop = $derived(opts.loop ?? true);
    const rovingFocusEnabled = $derived(opts.rovingFocus ?? true);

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
            set: (next: SelectionStateValue<string, Multiple>) => (opts.value = next),
            enumerable: true
        });
    }
    const selection = new SelectionState<string, Multiple>(selOpts);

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
        get value() {
            return selection.current;
        },
        set value(next: SelectionStateValue<string, Multiple>) {
            selection.current = next;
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
        get rovingFocus() {
            return rovingFocusEnabled;
        },
        isPressed,
        press,
        unpress,
        toggle,

        get root() {
            return {
                [rootPart.dataAttr]: '',
                [rootPart.attachKey]: combineAttachments(
                    rootPart.attachRef,
                    rovingFocusEnabled
                        ? rovingFocus({
                              target: `[${anatomy.parts.item().dataAttr}]`,
                              loop,
                              orientation
                          })
                        : null
                ),
                role: 'group' as const,
                'data-orientation': orientation,
                'data-disabled': disabled ? '' : undefined
            };
        },

        item(value: string, itemOpts: { disabled?: boolean } = {}) {
            const itemPart = anatomy.parts.item(value);

            return {
                [itemPart.dataAttr]: '',
                [itemPart.attachKey]: itemPart.attachRef,
                type: 'button' as const,
                'aria-pressed': isPressed(value),
                'data-state': isPressed(value) ? 'on' : 'off',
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
