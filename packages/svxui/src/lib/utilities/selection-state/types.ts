/**
 * Selection value type depending on single or multiple mode.
 */
export type SelectionStateValue<Value, Multiple extends boolean = true> =
    | (Multiple extends true ? Value[] : Value)
    | null
    | undefined;

/**
 * Options for configuring a `SelectionState` instance.
 * Provide `value` as a getter/setter to enable controlled mode.
 */
export type SelectionStateOptions<Value, Multiple extends boolean> = {
    /**
     * Initial value for uncontrolled mode.
     * In controlled mode, the value accessor takes precedence.
     */
    default?: SelectionStateValue<Value, Multiple>;
    /**
     * Controlled value. Use getter/setter syntax for reactivity.
     * When present, the instance operates in controlled mode.
     *
     * @example
     * let value = $state<string[]>([]);
     * new SelectionState({
     *   get value() { return value; },
     *   set value(v) { value = v; },
     *   multiple: true
     * });
     */
    value?: SelectionStateValue<Value, Multiple>;
    /**
     * Whether multiple items can be selected simultaneously.
     * Use getter syntax for reactivity.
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
