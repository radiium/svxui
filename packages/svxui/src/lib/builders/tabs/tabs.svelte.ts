import { rovingFocus } from '$lib/attachments/roving-focus/roving-focus.svelte.js';
import { SyncState } from '$lib/utilities/sync-state/sync-state.svelte.js';
import type { SyncStateOptions } from '$lib/utilities/sync-state/types.js';
import { Anatomy } from '$lib/internals/anatomy.svelte.js';
import { combineAttachments } from '$lib/utilities/combine-attachments/index.js';
import type { TabsOptions, TabsReturn } from './types.js';

export function useTabs(opts: TabsOptions = {}): TabsReturn {
    const anatomy = new Anatomy('tabs', ['root', 'triggerlist', 'trigger', 'content']);
    const rootPart = anatomy.parts.root();
    const triggerListPart = anatomy.parts.triggerlist();

    const orientation = $derived(opts.orientation ?? 'horizontal');
    const disabled = $derived(opts.disabled ?? false);
    const activateOnFocus = $derived(opts.activateOnFocus ?? true);
    const loop = $derived(opts.loop ?? true);

    const syncOpts: SyncStateOptions<string | undefined> = {
        default: opts.defaultValue ?? '',
        onChange: opts.onValueChange
    };
    if ('value' in opts) {
        Object.defineProperty(syncOpts, 'value', {
            get: () => opts.value ?? '',
            set: (v: string | undefined) => (opts.value = v),
            enumerable: true
        });
    }
    const valueState = new SyncState<string | undefined>(syncOpts);

    function isActive(value: string): boolean {
        return valueState.current === value;
    }

    function activate(value: string): void {
        if (disabled) return;
        valueState.current = value;
    }

    return {
        get value(): string | undefined {
            return valueState.current;
        },
        set value(next: string | undefined) {
            valueState.current = next;
        },
        get disabled() {
            return disabled;
        },
        get orientation() {
            return orientation;
        },
        get activateOnFocus() {
            return activateOnFocus;
        },
        get loop() {
            return loop;
        },
        isActive,
        activate,

        get root() {
            return {
                [rootPart.dataAttr]: '',
                [rootPart.attachKey]: rootPart.attachRef,
                'data-orientation': orientation,
                'data-disabled': disabled ? '' : undefined
            };
        },
        get triggerlist() {
            return {
                [triggerListPart.dataAttr]: '',
                [triggerListPart.attachKey]: combineAttachments(
                    triggerListPart.attachRef,
                    rovingFocus({
                        target: `[${anatomy.parts.trigger().dataAttr}]`,
                        loop,
                        orientation,
                        activateOnFocus
                    })
                ),
                role: 'tablist' as const,
                'data-orientation': orientation,
                'data-disabled': disabled ? '' : undefined
            };
        },

        trigger: (value: string, itemOpts: { disabled?: boolean } = {}) => {
            const triggerPart = anatomy.parts.trigger(value);
            const contentPart = anatomy.parts.content(value);

            return {
                get active() {
                    return isActive(value);
                },
                [triggerPart.dataAttr]: '',
                [triggerPart.attachKey]: triggerPart.attachRef,
                role: 'tab' as const,
                get 'aria-selected'() {
                    return isActive(value);
                },
                'aria-controls': contentPart.id,
                get 'data-state'() {
                    return isActive(value) ? 'active' : 'inactive';
                },
                'data-orientation': orientation,
                get 'data-disabled'() {
                    return disabled || (itemOpts.disabled ?? false) ? '' : undefined;
                },
                get disabled() {
                    return disabled || (itemOpts.disabled ?? false);
                },
                onclick: (e: MouseEvent) => {
                    if (disabled || (itemOpts.disabled ?? false)) return;
                    if (e.button !== 0) {
                        e.preventDefault();
                        return;
                    }
                    activate(value);
                }
            };
        },

        content: (value: string, itemOpts: { disabled?: boolean } = {}) => {
            const triggerPart = anatomy.parts.trigger(value);
            const contentPart = anatomy.parts.content(value);

            return {
                get active() {
                    return isActive(value);
                },
                [contentPart.dataAttr]: '',
                [contentPart.attachKey]: contentPart.attachRef,
                role: 'tabpanel' as const,
                tabindex: 0,
                'aria-labelledby': triggerPart.id,
                'data-orientation': orientation,
                get 'data-disabled'() {
                    return disabled || (itemOpts.disabled ?? false) ? '' : undefined;
                }
            };
        }
    };
}
