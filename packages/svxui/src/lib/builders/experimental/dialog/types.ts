export type DialogOptions = {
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
     * Prevents the dialog from opening.
     * @default false
     */
    disabled?: boolean;
    /**
     * If `true`, clicking outside the content closes the dialog.
     * @default true
     */
    closeOnOutsideClick?: boolean;
    /**
     * If `true`, pressing Escape closes the dialog and returns focus to the trigger.
     * @default true
     */
    closeOnEscape?: boolean;
    /**
     * If `true`, prevents body scroll while the dialog is open.
     * @default true
     */
    lockScroll?: boolean;
    /**
     * Element to focus when the dialog opens. Only applies when `modal` is `true`.
     * Accepts a CSS selector or an `HTMLElement`.
     */
    initialFocus?: HTMLElement | string;
    /**
     * If `true`, marks the content as a modal dialog (`aria-modal`) and enables focus trap.
     * @default true
     */
    modal?: boolean;
};

export type DialogReturn = {
    /**
     * Whether the dialog is open.
     */
    open: boolean;
    /**
     * Whether this dialog is the topmost active overlay.
     */
    readonly active: boolean;
    /**
     * Position of this dialog in the overlay stack (0-based).
     */
    readonly stackIndex: number;
    /**
     * Open the dialog. No-op when disabled.
     */
    show: () => void;
    /**
     * Close the dialog.
     */
    hide: () => void;
    /**
     * Toggle the dialog open state.
     */
    toggle: () => void;
    /**
     * Spread onto the trigger element.
     */
    readonly trigger: Record<string, unknown>;
    /**
     * Spread onto the backdrop element.
     */
    readonly backdrop: Record<string, unknown>;
    /**
     * Spread onto the dialog content element.
     */
    readonly content: Record<string, unknown>;
};
