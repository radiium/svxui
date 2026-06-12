export type CollapsibleOptions = {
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
     * Prevents the collapsible from opening or closing.
     * @default false
     */
    disabled?: boolean;
};

export type CollapsibleReturn = {
    /**
     * Whether the collapsible panel is open.
     */
    open: boolean;
    /**
     * Whether the collapsible is disabled.
     */
    readonly disabled: boolean;
    /**
     * Toggle open state. No-op when disabled.
     */
    toggle: () => void;
    /**
     * Spread onto the trigger element.
     */
    readonly trigger: Record<string, unknown>;
    /**
     * Spread onto the content element.
     */
    readonly content: Record<string, unknown>;
};
