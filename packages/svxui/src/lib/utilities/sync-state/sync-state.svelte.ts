import type { SyncStateOptions } from './types';

/**
 * A utility class that manages a single reactive value supporting both controlled and uncontrolled modes.
 * In controlled mode, reads and writes delegate to external `get`/`set` functions.
 * In uncontrolled mode, state is managed internally.
 */
export class SyncState<T> {
    #isControlled: boolean;
    #get: (() => T) | undefined;
    #set: ((next: T) => void) | undefined;
    #internalValue = $state<T>();
    #onChange?: (next: T) => void;

    /**
     * @param opts - Configuration options. Pass both `get` and `set` to enable controlled mode.
     */
    constructor(opts: SyncStateOptions<T>) {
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
            : (this.#internalValue as T);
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
