import { rovingFocus } from '$lib/attachments/roving-focus/roving-focus.svelte.js';
import { SyncState } from '$lib/utilities/sync-state/sync-state.svelte.js';
import { Anatomy } from '../shared/anatomy.svelte.js';
import { combineAttachments } from '../shared/combine-attachment.js';
import type { TabsOptions, TabsReturn } from './types.js';

export function useTabs(opts: TabsOptions = {}): TabsReturn {
    const anatomy = new Anatomy('tabs', ['root', 'triggerlist', 'trigger', 'content']);
    const rootPart = anatomy.parts.root();
    const triggerListPart = anatomy.parts.triggerlist();

    const orientation = $derived(opts.orientation ?? 'vertical');
    const disabled = $derived(opts.disabled ?? false);
    const activateOnFocus = $derived(opts.activateOnFocus ?? true);
    const loop = $derived(opts.loop ?? true);

    const valueState = new SyncState<string | undefined>({
        default: opts.defaultValue ?? '',
        onChange: opts.onValueChange,
        ...('value' in opts && {
            get: () => opts.value ?? '',
            set: (v) => (opts.value = v)
        })
    });

    function isActive(value: string): boolean {
        return valueState.current === value;
    }

    function activate(value: string): void {
        if (disabled) return;
        valueState.current = value;
    }

    return {
        // State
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
        // Anatomy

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
                'data-orientation': this.orientation,
                'data-disabled': this.disabled ? '' : undefined
            };
        },

        trigger: (value: string, opts: { disabled?: boolean } = {}) => {
            const triggerPart = anatomy.parts.trigger(value);
            const contentPart = anatomy.parts.content(value);
            const itemDisabled = disabled || (opts.disabled ?? false);

            return {
                [triggerPart.dataAttr]: '',
                [triggerPart.attachKey]: triggerPart.attachRef,
                role: 'tab' as const,
                'aria-selected': isActive(value),
                'aria-controls': contentPart.id,
                'data-state': isActive(value) ? 'active' : 'inactive',
                'data-orientation': orientation,
                'data-disabled': itemDisabled ? '' : undefined,
                disabled: itemDisabled,
                onclick: (e: MouseEvent) => {
                    if (itemDisabled) return;
                    if (e.button !== 0) {
                        e.preventDefault();
                        return;
                    }
                    activate(value);
                }
            };
        },

        content: (value: string, opts: { disabled?: boolean } = {}) => {
            const triggerPart = anatomy.parts.trigger(value);
            const contentPart = anatomy.parts.content(value);
            const itemDisabled = disabled || (opts.disabled ?? false);

            return {
                [contentPart.dataAttr]: '',
                [contentPart.attachKey]: contentPart.attachRef,
                role: 'tabpanel' as const,
                tabindex: 0,
                'aria-labelledby': triggerPart.id,
                'data-orientation': orientation,
                'data-disabled': itemDisabled ? '' : undefined
            };
        }
    };
}
