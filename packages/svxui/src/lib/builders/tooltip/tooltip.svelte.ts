import { keydown } from '$lib/attachments/keydown/keydown.svelte.js';
import { SyncState } from '$lib/utilities/sync-state/sync-state.svelte.js';
import type { SyncStateOptions } from '$lib/utilities/sync-state/types.js';
import { useFloating } from '$lib/utilities/use-floating/use-floating.svelte.js';
import { arrow, flip, offset, shift } from '@floating-ui/dom';
import { Anatomy } from '$lib/internals/anatomy.svelte.js';
import { combineAttachments } from '$lib/utilities/combine-attachments/index.js';
import { overlayStack } from '$lib/internals/overlay-stack.svelte.js';
import type { TooltipOptions, TooltipReturn } from './types.js';

export function useTooltip(opts: TooltipOptions = {}): TooltipReturn {
    const anatomy = new Anatomy('tooltip', ['trigger', 'content', 'arrow']);
    const triggerPart = anatomy.parts.trigger();
    const contentPart = anatomy.parts.content();
    const arrowPart = anatomy.parts.arrow();

    const disabled = $derived(opts.disabled ?? false);
    const openDelay = $derived(opts.openDelay ?? 0);
    const closeDelay = $derived(opts.closeDelay ?? 0);
    const closeOnPointerDown = $derived(opts.closeOnPointerDown ?? true);
    const closeOnEscape = $derived(opts.closeOnEscape ?? true);
    const forceVisible = $derived(opts.forceVisible ?? false);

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
            return opts?.placement ?? 'top';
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

    const isVisible = $derived(forceVisible || openState.current);

    let openTimer: ReturnType<typeof setTimeout> | undefined;
    let closeTimer: ReturnType<typeof setTimeout> | undefined;
    // pointerdown closes the tooltip; the focus event fired by the same click would re-open it without this flag
    let ignoreFocus = false;

    function show() {
        if (disabled) return;
        clearTimeout(closeTimer);
        openState.current = true;
    }

    function hide() {
        clearTimeout(openTimer);
        openState.current = false;
    }

    function scheduleShow() {
        if (disabled) return;
        clearTimeout(closeTimer);
        if (openDelay === 0) {
            show();
        } else {
            openTimer = setTimeout(show, openDelay);
        }
    }

    function scheduleHide() {
        clearTimeout(openTimer);
        if (closeDelay === 0) {
            hide();
        } else {
            closeTimer = setTimeout(hide, closeDelay);
        }
    }

    const triggerAttachments = combineAttachments(triggerPart.attachRef, floating.attachReference);
    const contentAttachments = combineAttachments(contentPart.attachRef, floating.attachFloating);
    const arrowAttachments = combineAttachments(arrowPart.attachRef, attachArrow);

    $effect(() => {
        if (!openState.current) return;

        const off = combineAttachments(
            keydown({
                enabled: closeOnEscape,
                key: 'Escape',
                onKeydown: (event: KeyboardEvent) => {
                    if (overlayStack.layers.length > 0) return;
                    event.preventDefault();
                    hide();
                    triggerPart.focus();
                }
            })
        )(document.body);

        return () => off();
    });

    return {
        get open(): boolean {
            return openState.current;
        },
        set open(next: boolean) {
            if (next) show();
            else hide();
        },

        get isVisible(): boolean {
            return isVisible;
        },

        show,
        hide,

        get trigger() {
            return {
                [triggerPart.dataAttr]: '',
                [triggerPart.attachKey]: triggerAttachments,
                'aria-describedby': contentPart.id,
                'data-state': isVisible ? 'open' : 'closed',
                'data-disabled': disabled ? '' : undefined,
                onpointerenter: () => scheduleShow(),
                onpointerleave: () => scheduleHide(),
                onfocus: () => {
                    if (ignoreFocus) {
                        ignoreFocus = false;
                        return;
                    }
                    scheduleShow();
                },
                onblur: () => {
                    ignoreFocus = false;
                    scheduleHide();
                },
                onpointerdown: () => {
                    if (closeOnPointerDown) {
                        ignoreFocus = true;
                        scheduleHide();
                    }
                }
            };
        },

        get content() {
            return {
                [contentPart.dataAttr]: '',
                [contentPart.attachKey]: contentAttachments,
                role: 'tooltip' as const,
                id: contentPart.id,
                'data-state': isVisible ? 'open' : 'closed',
                style: floating.style,
                onpointerenter: () => clearTimeout(closeTimer),
                onpointerleave: () => scheduleHide()
            };
        },

        get arrow() {
            return {
                [arrowPart.dataAttr]: '',
                [arrowPart.attachKey]: arrowAttachments,
                floatingState: floating.state,
                zIndex: 1
            };
        }
    };
}
