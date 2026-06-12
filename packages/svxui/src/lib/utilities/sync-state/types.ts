/**
 * Options for configuring a `SyncState` instance.
 * Provide both `get` and `set` to enable controlled mode.
 */
export type SyncStateOptions<Value> = {
    /**
     * Initial value used in uncontrolled mode.
     */
    default?: Value;
    /**
     * External getter. Required alongside `set` to enable controlled mode.
     */
    get?: () => Value;
    /**
     * External setter. Required alongside `get` to enable controlled mode.
     */
    set?: (next: Value) => void;
    /**
     * Callback called after every write, in both controlled and uncontrolled modes.
     */
    onChange?: (next: Value) => void;
};
