import type { FloatingOptions } from '$lib/utilities/use-floating/types.js';

export type TooltipOptions = FloatingOptions & {
    /**
     * Controlled open state.
     */
    open?: boolean;
    /**
     * Called when the open state changes.
     */
    onOpenChange?: (open: boolean) => void;
    /**
     * Initial open state for uncontrolled usage.
     * @default false
     */
    defaultOpen?: boolean;
    /**
     * Prevents the tooltip from opening.
     * @default false
     */
    disabled?: boolean;
    /**
     * Forces the tooltip to stay visible regardless of hover or focus state.
     * @default false
     */
    forceVisible?: boolean;
    /**
     * Tooltip open delay in milliseconds.
     * @default 0
     */
    openDelay?: number;
    /**
     * Tooltip close delay in milliseconds.
     * @default 0
     */
    closeDelay?: number;
    /**
     * If `true`, tooltip will close if trigger is pressed.
     * @default true
     */
    closeOnPointerDown?: boolean;
    /**
     * If `true`, pressing Escape closes the tooltip.
     * @default true
     */
    closeOnEscape?: boolean;
    /**
     * Tooltip offset from target in pixels.
     * @default 8
     */
    offset?: number;
};

export type TooltipReturn = {
    /**
     * Whether the tooltip is open (controlled state only, ignores forceVisible).
     */
    open: boolean;
    /**
     * Whether the tooltip is currently visible (open or forceVisible).
     */
    readonly isVisible: boolean;
    /**
     * Show the tooltip immediately, bypassing the open delay.
     */
    show: () => void;
    /**
     * Hide the tooltip immediately, bypassing the close delay.
     */
    hide: () => void;
    /**
     * Spread onto the trigger element.
     */
    readonly trigger: Record<string, unknown>;
    /**
     * Spread onto the tooltip content element.
     */
    readonly content: Record<string, unknown>;
    /**
     * Spread onto the arrow element.
     */
    readonly arrow: Record<string, unknown>;
};
