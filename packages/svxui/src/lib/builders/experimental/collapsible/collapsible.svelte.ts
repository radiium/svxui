import { SyncState } from '$lib/utilities/sync-state/sync-state.svelte.js';
import { Anatomy } from '../shared/anatomy.svelte.js';
import type { CollapsibleOptions, CollapsibleReturn } from './types.js';

export function useCollapsible(opts: CollapsibleOptions = {}): CollapsibleReturn {
    const anatomy = new Anatomy('collapsible', ['trigger', 'content']);
    const triggerPart = anatomy.parts.trigger();
    const contentPart = anatomy.parts.content();

    const openState = new SyncState<boolean>({
        default: opts.defaultOpen ?? false,
        onChange: opts.onOpenChange,
        ...('open' in opts && {
            get: () => opts.open ?? false,
            set: (v) => (opts.open = v)
        })
    });

    const disabled = $derived(opts.disabled ?? false);

    return {
        // State
        get open(): boolean {
            return openState.current;
        },
        set open(next: boolean) {
            openState.current = next;
        },
        get disabled() {
            return disabled;
        },
        toggle: () => {
            if (disabled) return;
            openState.current = !openState.current;
        },
        // Anatomy
        get trigger() {
            return {
                [triggerPart.dataAttr]: '',
                [triggerPart.attachKey]: triggerPart.attachRef,
                type: 'button' as const,
                'aria-expanded': openState.current,
                'aria-controls': contentPart.id,
                'aria-disabled': this.disabled ? true : undefined,
                'data-state': openState.current ? 'open' : 'closed',
                'data-disabled': this.disabled ? '' : undefined,
                onclick: this.toggle
            };
        },
        get content() {
            return {
                [contentPart.dataAttr]: '',
                [contentPart.attachKey]: contentPart.attachRef,
                role: 'region' as const,
                'aria-labelledby': triggerPart.id,
                'data-state': openState.current ? 'open' : 'closed'
            };
        }
    };
}
