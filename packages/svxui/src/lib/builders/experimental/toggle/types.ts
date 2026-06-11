export type ToggleOptions = {
    /**
     * Controlled pressed state.
     */
    pressed?: boolean;
    /**
     * Called when the pressed state changes.
     */
    onPressedChange?: (pressed: boolean) => void;
    /**
     * Initial pressed state for uncontrolled usage.
     * @default false
     */
    defaultPressed?: boolean;
    /**
     * Prevents the toggle from being pressed.
     * @default false
     */
    disabled?: boolean;
};

export type ToggleReturn = {
    /**
     * Whether the toggle is pressed.
     */
    pressed: boolean;
    /**
     * Whether the toggle is disabled.
     */
    readonly disabled: boolean;
    /**
     * Toggle the pressed state. No-op when disabled.
     */
    toggle: () => void;
    /**
     * Spread onto the toggle root element.
     */
    readonly root: Record<string, unknown>;
};
