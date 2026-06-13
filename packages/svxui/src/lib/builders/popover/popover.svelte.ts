import { clickOutside } from '$lib/attachments/click-outside/click-outside.svelte.js';
import { focusTrap } from '$lib/attachments/focus-trap/focus-trap.svelte.js';
import { keydown } from '$lib/attachments/keydown/keydown.svelte.js';
import { scrolllock } from '$lib/attachments/scrolllock/scrolllock.svelte.js';
import { SyncState } from '$lib/utilities/sync-state/sync-state.svelte.js';
import type { SyncStateOptions } from '$lib/utilities/sync-state/types.js';
import { useFloating } from '$lib/utilities/use-floating/use-floating.svelte.js';
import { arrow, flip, offset, shift } from '@floating-ui/dom';
import { Anatomy } from '$lib/internals/anatomy.svelte.js';
import { combineAttachments } from '$lib/utilities/combine-attachments/index.js';
import { overlayStack } from '$lib/internals/overlay-stack.svelte.js';
import { useId } from '$lib/utilities/use-id/index.js';
import { untrack } from 'svelte';
import type { PopoverOptions, PopoverReturn } from './types.js';

export function usePopover(opts: PopoverOptions = {}): PopoverReturn {
    const anatomy = new Anatomy('popover', ['trigger', 'content', 'backdrop', 'arrow']);
    const triggerPart = anatomy.parts.trigger();
    const contentPart = anatomy.parts.content();
    const backdropPart = anatomy.parts.backdrop();
    const arrowPart = anatomy.parts.arrow();

    const stackId = useId();

    const syncOpts: SyncStateOptions<boolean> = {
        default: opts.defaultOpen ?? false,
        onChange: opts.onOpenChange
    };
    if ('open' in opts) {
        Object.defineProperty(syncOpts, 'value', {
            get: () => opts.open ?? false,
            set: (next: boolean) => (opts.open = next),
            enumerable: true
        });
    }
    const openState = new SyncState<boolean>(syncOpts);

    const disabled = $derived(opts.disabled ?? false);
    const closeOnOutsideClick = $derived(opts.closeOnOutsideClick ?? true);
    const closeOnEscape = $derived(opts.closeOnEscape ?? true);
    const modal = $derived(opts.modal ?? false);
    const lockScroll = $derived(opts.lockScroll ?? false);
    const active = $derived(overlayStack.isActive(stackId));
    const stackIndex = $derived(overlayStack.indexOf(stackId));

    let arrowEl = $state<Element | undefined>();
    function attachArrow(node: Element) {
        arrowEl = node;
        return () => (arrowEl = undefined);
    }

    const floating = useFloating({
        get transform() {
            return opts?.transform;
        },
        get strategy() {
            return opts?.strategy;
        },
        get placement() {
            return opts?.placement ?? 'bottom';
        },
        get middleware() {
            return (
                opts?.middleware ?? [
                    offset(opts.offset ?? 8),
                    flip(),
                    shift(),
                    arrowEl && arrow({ element: arrowEl })
                ]
            );
        },
        get platform() {
            return opts?.platform;
        },
        get autoUpdate() {
            return opts?.autoUpdate;
        }
    });

    function show() {
        if (disabled) return;
        openState.current = true;
    }

    function hide() {
        openState.current = false;
    }

    function toggle() {
        if (openState.current) hide();
        else show();
    }

    const triggerAttachments = combineAttachments(triggerPart.attachRef, floating.attachReference);

    const contentAttachments = $derived(
        combineAttachments(
            contentPart.attachRef,
            floating.attachFloating,
            clickOutside({
                enabled: closeOnOutsideClick,
                ignoreElements: [triggerPart.ref],
                onClickOutside: () => {
                    if (!overlayStack.isActive(stackId)) return;
                    hide();
                }
            }),
            focusTrap({
                enabled: modal,
                initialFocus: opts.initialFocus
            })
        )
    );
    const arrowAttachments = combineAttachments(arrowPart.attachRef, attachArrow);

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
                [triggerPart.attachKey]: triggerAttachments,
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

        get content() {
            return {
                [contentPart.dataAttr]: '',
                [contentPart.attachKey]: contentAttachments,
                role: 'dialog' as const,
                id: contentPart.id,
                'aria-modal': modal || undefined,
                'data-state': openState.current ? 'open' : 'closed',
                inert: active ? undefined : true,
                style: floating.style
            };
        },

        get arrow() {
            return {
                [arrowPart.dataAttr]: '',
                [arrowPart.attachKey]: arrowAttachments,
                floatingState: floating.state,
                zIndex: 1
            };
        },

        get backdrop() {
            return {
                [backdropPart.dataAttr]: '',
                [backdropPart.attachKey]: backdropPart.attachRef,
                'data-state': openState.current ? 'open' : 'closed',
                inert: active ? undefined : true
            };
        }
    };
}
