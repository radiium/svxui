import { clickOutside } from '$lib/attachments/click-outside/click-outside.svelte.js';
import { focusTrap } from '$lib/attachments/focus-trap/focus-trap.svelte.js';
import { keydown } from '$lib/attachments/keydown/keydown.svelte.js';
import { scrolllock } from '$lib/attachments/scrolllock/scrolllock.svelte.js';
import { SyncState } from '$lib/utilities/sync-state/sync-state.svelte.js';
import { useId } from '$lib/utilities/use-id/index.js';
import { untrack } from 'svelte';
import { Anatomy } from '../shared/anatomy.svelte.js';
import { combineAttachments } from '../shared/combine-attachment.js';
import { overlayStack } from '../shared/overlay-stack.svelte.js';
import type { DialogOptions, DialogReturn } from './types.js';

/**
 * Manages dialog visibility with optional focus trap, scroll lock, and backdrop handling.
 */
export function useDialog(opts: DialogOptions = {}): DialogReturn {
    const anatomy = new Anatomy('dialog', ['trigger', 'backdrop', 'content']);
    const triggerPart = anatomy.parts.trigger();
    const contentPart = anatomy.parts.content();
    const backdropPart = anatomy.parts.backdrop();

    const stackId = useId();

    const openState = new SyncState<boolean>({
        default: opts.defaultOpen ?? false,
        ...('open' in opts && {
            get: () => opts.open ?? false,
            set: (next) => (opts.open = next)
        }),
        onChange: opts.onOpenChange
    });

    const disabled = $derived(opts.disabled ?? false);
    const closeOnOutsideClick = $derived(opts.closeOnOutsideClick ?? true);
    const closeOnEscape = $derived(opts.closeOnEscape ?? true);
    const lockScroll = $derived(opts.lockScroll ?? true);
    const modal = $derived(opts.modal ?? true);
    const active = $derived(overlayStack.isActive(stackId));
    const stackIndex = $derived(overlayStack.indexOf(stackId));

    function show(): void {
        if (disabled) return;
        openState.current = true;
    }

    function hide(): void {
        if (!openState.current) return;
        openState.current = false;
    }

    function toggle(): void {
        if (openState.current) {
            hide();
        } else {
            show();
        }
    }

    const contentAttachments = $derived(
        combineAttachments(
            contentPart.attachRef,
            clickOutside({
                enabled: closeOnOutsideClick,
                ignoreElements: [triggerPart.ref],
                onClickOutside: () => {
                    if (!overlayStack.isActive(stackId)) return;
                    hide();
                }
            }),
            focusTrap({
                enabled: modal && active,
                initialFocus: opts.initialFocus
            })
        )
    );

    $effect(() => {
        if (!openState.current) return;

        untrack(() => overlayStack.push(stackId));

        const off = combineAttachments(
            scrolllock({ enabled: lockScroll }),
            keydown({
                enabled: closeOnEscape,
                key: 'Escape',
                onKeydown: (event: KeyboardEvent) => {
                    if (!overlayStack.isActive(stackId)) return;
                    event.preventDefault();
                    hide();
                    triggerPart.focus();
                }
            })
        )(document.body);

        return () => {
            untrack(() => overlayStack.pop(stackId));
            off();
        };
    });

    return {
        get open(): boolean {
            return openState.current;
        },
        set open(next: boolean) {
            if (next) show();
            else hide();
        },
        get active(): boolean {
            return active;
        },
        get stackIndex(): number {
            return stackIndex;
        },

        show,
        hide,
        toggle,

        get trigger() {
            return {
                [triggerPart.dataAttr]: '',
                [triggerPart.attachKey]: triggerPart.attachRef,
                type: 'button' as const,
                'aria-expanded': openState.current,
                'aria-haspopup': 'dialog' as const,
                'aria-controls': contentPart.id,
                'data-state': openState.current ? 'open' : 'closed',
                'data-disabled': disabled ? '' : undefined,
                disabled: disabled || undefined,
                onclick: () => toggle()
            };
        },

        get backdrop() {
            return {
                [backdropPart.dataAttr]: '',
                [backdropPart.attachKey]: backdropPart.attachRef,
                'data-state': openState.current ? 'open' : 'closed',
                inert: active ? undefined : true
            };
        },

        get content() {
            return {
                [contentPart.dataAttr]: '',
                [contentPart.attachKey]: contentAttachments,
                role: 'dialog' as const,
                id: contentPart.id,
                'aria-modal': modal || undefined,
                'data-state': openState.current ? 'open' : 'closed',
                inert: active ? undefined : true
            };
        }
    };
}
