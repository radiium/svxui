/**
 * Options for configuring a `SyncState` instance.
 * Provide `value` as a getter/setter to enable controlled mode.
 */
export type SyncStateOptions<Value> = {
    /**
     * Initial value used in uncontrolled mode.
     */
    default?: Value;
    /**
     * Controlled value. Use getter/setter syntax for reactivity.
     * When present, the instance operates in controlled mode.
     *
     * @example
     * let external = $state(0);
     * new SyncState({
     *   get value() { return external; },
     *   set value(v) { external = v; }
     * });
     */
    value?: Value;
    /**
     * Callback called after every write, in both controlled and uncontrolled modes.
     */
    onChange?: (next: Value) => void;
};
