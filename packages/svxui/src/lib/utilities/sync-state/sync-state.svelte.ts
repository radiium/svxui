import type { SyncStateOptions } from './types';

/**
 * A utility that manages a single reactive value supporting both controlled and uncontrolled modes.
 * In controlled mode, reads and writes delegate to external `get`/`set` functions.
 * In uncontrolled mode, state is managed internally.
 */
export class SyncState<Value> {
    #isControlled: boolean;
    #internalValue = $state<Value>();
    #get: (() => Value) | undefined;
    #set: ((next: Value) => void) | undefined;
    #onChange?: (next: Value) => void;

    constructor(opts: SyncStateOptions<Value>) {
        this.#isControlled = 'get' in opts && 'set' in opts;
        this.#internalValue = opts.default;
        this.#get = opts.get;
        this.#set = opts.set;
        this.#onChange = opts.onChange;
    }

    /**
     * Current value. Reads from the external getter when controlled, from internal state otherwise.
     * On write, delegates to the external setter when controlled, or updates internal state.
     * `onChange` is always called after every write.
     */
    get current() {
        return this.#isControlled && this.#get //
            ? this.#get()
            : (this.#internalValue as Value);
    }

    set current(next) {
        if (this.#isControlled && this.#set) {
            this.#set(next);
        } else {
            this.#internalValue = next;
        }
        this.#onChange?.(next);
    }
}
