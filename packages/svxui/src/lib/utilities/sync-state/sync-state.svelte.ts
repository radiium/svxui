import type { SyncStateOptions } from './types';

/**
 * A utility that manages a single reactive value supporting both controlled and uncontrolled modes.
 * In controlled mode, reads and writes delegate to the `value` getter/setter on the options object.
 * In uncontrolled mode, state is managed internally.
 */
export class SyncState<Value> {
    #isControlled: boolean;
    #internalValue = $state<Value>();
    #opts: SyncStateOptions<Value>;

    constructor(opts: SyncStateOptions<Value>) {
        this.#isControlled = 'value' in opts;
        this.#internalValue = opts.default;
        this.#opts = opts;
    }

    /**
     * Current value. Reads from the `value` accessor when controlled, from internal state otherwise.
     * On write, delegates to the `value` setter when controlled, or updates internal state.
     * `onChange` is always called after every write.
     */
    get current(): Value {
        return this.#isControlled
            ? (this.#opts.value as Value)
            : (this.#internalValue as Value);
    }

    set current(next: Value) {
        if (this.#isControlled) {
            this.#opts.value = next;
        } else {
            this.#internalValue = next;
        }
        this.#opts.onChange?.(next);
    }
}
