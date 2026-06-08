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
        this.#state = new SyncState<SelectionStateValue<Value, Multiple>>({
            default: opts.defaultValue,
            ...('value' in opts && {
                get: () => opts.value,
                set: (next) => (opts.value = next)
            }),
            onChange: opts.onValueChange
        });
        this.#isEqual = opts.compare ?? ((a, b) => a === b);
    }

    /**
     * Current selection value. Reads from external value when controlled.
     */
    get value(): SelectionStateValue<Value, Multiple> {
        // When `multiple` changes, coerce the current value to the correct type:
        // array for multiple mode, undefined for single mode.
        const raw = this.#state.current;

        if (this.multiple && !Array.isArray(raw)) {
            return [] as SelectionStateValue<Value, Multiple>;
        }
        if (!this.multiple && Array.isArray(raw)) {
            return undefined as SelectionStateValue<Value, Multiple>;
        }
        return raw;
    }

    /**
     * Set the current selection, delegating to the controlled setter when applicable.
     */
    set value(val: SelectionStateValue<Value, Multiple>) {
        this.#state.current = val;
    }

    /**
     * Whether multiple items can be selected simultaneously
     */
    get multiple(): Multiple {
        return (this.#opts.multiple ?? false) as Multiple;
    }

    /**
     * Number of currently selected items.
     */
    get count(): number {
        if (this.multiple && Array.isArray(this.value)) {
            return this.value.length;
        }
        return this.value === null || this.value === undefined ? 0 : 1;
    }

    /**
     * Returns `true` if the given item is currently selected.
     * @param item - The value to check.
     */
    has(item: Value): boolean {
        if (this.multiple && Array.isArray(this.value)) {
            return this.value.some((v) => this.#isEqual(v, item));
        }
        return this.value !== undefined && this.#isEqual(this.value as Value, item);
    }

    /**
     * Selects the given item. In multiple mode, appends it if not already selected.
     * @param item - The value to select.
     */
    select(item: Value): void {
        if (this.multiple && Array.isArray(this.value)) {
            if (!this.has(item)) {
                this.value = [...this.value, item] as SelectionStateValue<Value, Multiple>;
            }
        } else {
            if (!this.has(item)) {
                this.value = item as SelectionStateValue<Value, Multiple>;
            }
        }
    }

    /**
     * Deselects the given item. In single mode, clears the selection if it matches.
     * @param item - The value to deselect.
     */
    deselect(item: Value): void {
        if (this.multiple && Array.isArray(this.value)) {
            if (this.has(item)) {
                this.value = this.value.filter((o) => !this.#isEqual(o, item)) as SelectionStateValue<
                    Value,
                    Multiple
                >;
            }
        } else {
            if (this.value !== undefined && this.#isEqual(this.value as Value, item)) {
                this.value = undefined as SelectionStateValue<Value, Multiple>;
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
        if (this.multiple && Array.isArray(this.value)) {
            this.value = [] as SelectionStateValue<Value, Multiple>;
        } else {
            this.value = undefined;
        }
    }
}
