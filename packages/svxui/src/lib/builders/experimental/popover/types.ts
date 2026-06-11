import type { FloatingOptions } from '$lib/utilities/use-floating/types.js';

export type PopoverOptions = FloatingOptions & {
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
     * Prevents the popover from opening.
     * @default false
     */
    disabled?: boolean;
    /**
     * Distance between the trigger and the floating content in pixels.
     * @default 8
     */
    offset?: number;
    /**
     * If `true`, clicking outside the content closes the popover.
     * @default true
     */
    closeOnOutsideClick?: boolean;
    /**
     * If `true`, pressing Escape closes the popover and returns focus to the trigger.
     * @default true
     */
    closeOnEscape?: boolean;
    /**
     * If `true`, prevents body scroll while the popover is open.
     * @default false
     */
    lockScroll?: boolean;
    /**
     * If `true`, enables focus trap and marks the content as a modal dialog.
     * @default false
     */
    modal?: boolean;
    /**
     * Element to focus when the popover opens. Only applies when `modal` is `true`.
     * Accepts a CSS selector or an `HTMLElement`.
     */
    initialFocus?: HTMLElement | string;
};

export type PopoverReturn = {
    /**
     * Whether the popover is open.
     */
    open: boolean;
    /**
     * Whether this popover is the topmost active overlay.
     */
    readonly active: boolean;
    /**
     * Position of this popover in the overlay stack (0-based).
     */
    readonly stackIndex: number;
    /**
     * Open the popover. No-op when disabled.
     */
    show: () => void;
    /**
     * Close the popover.
     */
    hide: () => void;
    /**
     * Toggle the popover open state.
     */
    toggle: () => void;
    /**
     * Spread onto the trigger element.
     */
    readonly trigger: Record<string, unknown>;
    /**
     * Spread onto the floating content element.
     */
    readonly content: Record<string, unknown>;
    /**
     * Spread onto the arrow element.
     */
    readonly arrow: Record<string, unknown>;
    /**
     * Spread onto the backdrop element (for modal usage).
     */
    readonly backdrop: Record<string, unknown>;
};
