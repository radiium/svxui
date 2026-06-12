/**
 * Selection value type depending on single or multiple mode.
 */
export type SelectionStateValue<Value, Multiple extends boolean = true> =
    | (Multiple extends true ? Value[] : Value)
    | null
    | undefined;

/**
 * Options for configuring a `SelectionState` instance.
 * Provide both `get` and `set` to enable controlled mode.
 */
export type SelectionStateOptions<Value, Multiple extends boolean> = {
    /**
     * Initial value for uncontrolled mode.
     * In controlled mode, the external getter takes precedence.
     */
    default?: SelectionStateValue<Value, Multiple>;
    /**
     * External getter. Required alongside `set` to enable controlled mode.
     */
    get?: () => SelectionStateValue<Value, Multiple>;
    /**
     * External setter. Required alongside `get` to enable controlled mode.
     */
    set?: (next: SelectionStateValue<Value, Multiple>) => void;
    /**
     * Whether multiple items can be selected simultaneously.
     */
    multiple?: Multiple;
    /**
     * Callback called after every write, in both controlled and uncontrolled modes.
     */
    onChange?: (newValue: SelectionStateValue<Value, Multiple>) => void;
    /**
     * Custom equality function used to compare values.
     * @default (a, b) => a === b
     */
    compare?: (a: Value, b: Value) => boolean;
};
