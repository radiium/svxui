import { SyncState } from '$lib/utilities/sync-state/sync-state.svelte.js';
import type { SyncStateOptions } from '$lib/utilities/sync-state/types.js';
import { Anatomy } from '$lib/internals/anatomy.svelte.js';
import type { CollapsibleOptions, CollapsibleReturn } from './types.js';

export function useCollapsible(opts: CollapsibleOptions = {}): CollapsibleReturn {
    const anatomy = new Anatomy('collapsible', ['trigger', 'content']);
    const triggerPart = anatomy.parts.trigger();
    const contentPart = anatomy.parts.content();

    const syncOpts: SyncStateOptions<boolean> = {
        default: opts.defaultOpen ?? false,
        onChange: opts.onOpenChange
    };
    if ('open' in opts) {
        Object.defineProperty(syncOpts, 'value', {
            get: () => opts.open ?? false,
            set: (v: boolean) => (opts.open = v),
            enumerable: true
        });
    }
    const openState = new SyncState<boolean>(syncOpts);

    const disabled = $derived(opts.disabled ?? false);

    function toggle() {
        if (disabled) return;
        openState.current = !openState.current;
    }

    return {
        get open(): boolean {
            return openState.current;
        },
        set open(next: boolean) {
            openState.current = next;
        },
        get disabled() {
            return disabled;
        },
        toggle,

        get trigger() {
            return {
                [triggerPart.dataAttr]: '',
                [triggerPart.attachKey]: triggerPart.attachRef,
                type: 'button' as const,
                'aria-expanded': openState.current,
                'aria-controls': contentPart.id,
                'aria-disabled': disabled ? true : undefined,
                'data-state': openState.current ? 'open' : 'closed',
                'data-disabled': disabled ? '' : undefined,
                onclick: toggle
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
