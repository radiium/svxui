import { SyncState } from '../sync-state/sync-state.svelte.js';
import type { SelectionStateOptions, SelectionStateValue } from './types.js';

/**
 * A utility class that manages single or multiple selection state with methods to query and update the current selection.
 * Supporting both controlled and uncontrolled modes.
 */
export class SelectionState<Value, Multiple extends boolean> {
    #opts: SelectionStateOptions<Value, Multiple>;
    #state: SyncState<SelectionStateValue<Value, Multiple>>;
    #isEqual: (a: Value, b: Value) => boolean;

    constructor(opts: SelectionStateOptions<Value, Multiple>) {
        this.#opts = opts;
        this.#isEqual = opts.compare ?? ((a, b) => a === b);

        if ('value' in opts) {
            this.#state = new SyncState<SelectionStateValue<Value, Multiple>>({
                default: opts.default,
                get value() {
                    return opts.value;
                },
                set value(next) {
                    opts.value = next;
                },
                get onChange() {
                    return opts.onChange;
                }
            });
        } else {
            this.#state = new SyncState<SelectionStateValue<Value, Multiple>>({
                default: opts.default,
                get onChange() {
                    return opts.onChange;
                }
            });
        }
    }

    /**
     * Current selection value. Reads from the `current` accessor when controlled, from internal state otherwise.
     * On write, delegates to the `current` setter when controlled, or updates internal state.
     * `onChange` is always called after every write.
     */
    get current(): SelectionStateValue<Value, Multiple> {
        const raw = this.#state.current;

        if (this.multiple && !Array.isArray(raw)) {
            return [] as SelectionStateValue<Value, Multiple>;
        }
        if (!this.multiple && Array.isArray(raw)) {
            return undefined as SelectionStateValue<Value, Multiple>;
        }
        return raw;
    }

    set current(val: SelectionStateValue<Value, Multiple>) {
        this.#state.current = val;
    }

    /**
     * Whether multiple items can be selected simultaneously.
     */
    get multiple(): Multiple {
        return (this.#opts.multiple ?? false) as Multiple;
    }

    /**
     * Number of currently selected items.
     */
    get count(): number {
        if (this.multiple && Array.isArray(this.current)) {
            return this.current.length;
        }
        return this.current === null || this.current === undefined ? 0 : 1;
    }

    /**
     * Returns `true` if the given item is currently selected.
     * @param item - The value to check.
     */
    has(item: Value): boolean {
        if (this.multiple && Array.isArray(this.current)) {
            return this.current.some((v) => this.#isEqual(v, item));
        }
        return this.current !== undefined && this.#isEqual(this.current as Value, item);
    }

    /**
     * Selects the given item. In multiple mode, appends it if not already selected.
     * @param item - The value to select.
     */
    select(item: Value): void {
        if (this.multiple && Array.isArray(this.current)) {
            if (!this.has(item)) {
                this.current = [...this.current, item] as SelectionStateValue<Value, Multiple>;
            }
        } else {
            if (!this.has(item)) {
                this.current = item as SelectionStateValue<Value, Multiple>;
            }
        }
    }

    /**
     * Deselects the given item. In single mode, clears the selection if it matches.
     * @param item - The value to deselect.
     */
    deselect(item: Value): void {
        if (this.multiple && Array.isArray(this.current)) {
            if (this.has(item)) {
                this.current = this.current.filter((o) => !this.#isEqual(o, item)) as SelectionStateValue<
                    Value,
                    Multiple
                >;
            }
        } else {
            if (this.current !== undefined && this.#isEqual(this.current as Value, item)) {
                this.current = undefined as SelectionStateValue<Value, Multiple>;
            }
        }
    }

    /**
     * Toggles the selection state of the given item.
     * @param item - The value to toggle.
     */
    toggle(item: Value): void {
        if (this.has(item)) {
            this.deselect(item);
        } else {
            this.select(item);
        }
    }

    /**
     * Resets the selection to empty (undefined in single mode, [] in multiple mode).
     */
    clear(): void {
        if (this.multiple && Array.isArray(this.current)) {
            this.current = [] as SelectionStateValue<Value, Multiple>;
        } else {
            this.current = undefined;
        }
    }
}
