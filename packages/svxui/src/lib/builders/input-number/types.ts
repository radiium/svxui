export type InputNumberOptions = {
    /**
     * Controlled value. Use `null` to represent an empty field.
     */
    value?: number | null;
    /**
     * Called when the value changes.
     */
    onValueChange?: (value: number | null | undefined) => void;
    /**
     * Initial value for uncontrolled usage.
     */
    defaultValue?: number;
    /**
     * Minimum allowed value. Clamps on input and blocks decrement when reached.
     */
    min?: number | null;
    /**
     * Maximum allowed value. Clamps on input and blocks increment when reached.
     */
    max?: number | null;
    /**
     * Amount to increment or decrement on each step.
     * @default 1
     */
    step?: number | null;
    /**
     * Number of decimal places to round to when setting a value.
     */
    decimals?: number;
    /**
     * Disables the field, blocking all interactions.
     * @default false
     */
    disabled?: boolean;
};

export type InputNumberReturn = {
    /**
     * Current numeric value, or `null`/`undefined` if empty.
     */
    value: number | null | undefined;
    /**
     * Resolved minimum value.
     */
    readonly min: number | null | undefined;
    /**
     * Resolved maximum value.
     */
    readonly max: number | null | undefined;
    /**
     * Resolved step increment. Always a number.
     * @default 1
     */
    readonly step: number;
    /**
     * Number of decimal places applied on set.
     */
    readonly decimals: number | undefined;
    /**
     * Whether the value can be decremented (not disabled, not at minimum).
     */
    readonly canDecrement: boolean;
    /**
     * Whether the value can be incremented (not disabled, not at maximum).
     */
    readonly canIncrement: boolean;
    /**
     * Value formatted as a string for display. Empty string when value is null or undefined.
     */
    readonly formatted: string;
    /**
     * Decrement the value by one step. No-op when disabled or at minimum.
     */
    decrement: () => void;
    /**
     * Increment the value by one step. No-op when disabled or at maximum.
     */
    increment: () => void;
    /**
     * Reset to `defaultValue` if defined, otherwise to 0 (clamped to bounds).
     */
    reset: (to?: number) => void;
    /**
     * Spread onto the `<input>` element.
     * Commits the value (clamp + round) on blur or Enter via `onchange`.
     */
    readonly input: Record<string, unknown>;
    /**
     * Spread onto the decrement button element.
     */
    readonly decrementButton: Record<string, unknown>;
    /**
     * Spread onto the increment button element.
     */
    readonly incrementButton: Record<string, unknown>;
};
