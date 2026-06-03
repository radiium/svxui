/**
 * Options for configuring a `SyncState` instance.
 * Provide both `get` and `set` to enable controlled mode.
 */
export type SyncStateOptions<T> = {
    /**
     * Initial value used in uncontrolled mode.
     */
    default: T;
    /**
     * External getter. Required alongside `set` to enable controlled mode.
     */
    get?: () => T;
    /**
     * External setter. Required alongside `get` to enable controlled mode.
     */
    set?: (next: T) => void;
    /**
     * Callback called after every write, in both controlled and uncontrolled modes.
     */
    onChange?: (next: T) => void;
};
