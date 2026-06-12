import type { NavigationOrientation } from '$lib/shared.types.js';
import { createAttachmentKey } from 'svelte/attachments';
import { getNavigationKeys, getNextIndex } from './keyboard-nav.js';

/**
 * Options for the `RovingFocus` class.
 * Supports controlled mode by passing getter/setter accessors on `focused`.
 */
export type RovingFocusOptions = {
    /**
     * The id of the item that currently holds the roving focus (tabindex="0").
     * Pass a getter/setter for controlled mode:
     * `{ get focused() { return val }, set focused(v) { val = v } }`
     */
    focused?: string | null | undefined;
    /** Called whenever the focused item changes (arrow keys, Tab, or programmatic focus). */
    onFocusedChange?: (id: string | null | undefined) => void;
    /** Arrow key directions to enable. Defaults to `'horizontal'`. */
    orientation?: NavigationOrientation;
    /** Whether navigation wraps around at the edges. Defaults to `true`. */
    loop?: boolean;
};

/** Options passed to `RovingFocus.item()`. */
export type RovingFocusItemOptions = {
    /**
     * Stable id for this item. Required for controlled mode — the reactive tabindex
     * getter needs to know the id at render time.
     */
    id?: string;
    /** Disabled items are skipped during keyboard navigation. */
    disabled?: boolean;
};

/**
 * Implements the roving tabindex keyboard navigation pattern.
 *
 * Exactly one item has `tabindex="0"` at any time (the "roving" item).
 * Arrow keys move focus between items; Tab exits the group entirely.
 * Suitable for tab lists, toggle groups, and toolbar patterns.
 *
 * Usage:
 * ```svelte
 * <button {...rovingFocus.item({ id: tab.value })} />
 * ```
 */
export class RovingFocus {
    #options: RovingFocusOptions;
    #items = new Map<string, { node: HTMLElement; disabled?: boolean }>();
    #internalState = $state<string | null | undefined>();
    #itemAttachmentKey = createAttachmentKey();

    constructor(options: RovingFocusOptions = {}) {
        this.#options = options;
    }

    /** The id of the item with `tabindex="0"`. Reactive in controlled and uncontrolled modes. */
    get focused(): string | null | undefined {
        return this.#options.focused ?? this.#internalState;
    }

    set focused(value: string | null | undefined) {
        if ('focused' in this.#options) {
            this.#options.focused = value;
        } else {
            this.#internalState = value;
        }
    }

    /** Returns `true` if the given id is the currently focused item. Reactive. */
    isFocused(id: string): boolean {
        return this.focused === id;
    }

    /** Moves DOM focus to the given item and updates the roving state. */
    #moveFocus(id: string): void {
        const item = this.#items.get(id);
        if (!item || item.disabled) return;
        this.focused = id; // reactive — tabindex getter updates via Svelte re-render
        item.node.focus();
    }

    /**
     * Returns props to spread on each focusable item.
     * Sets `id` and a reactive `tabindex` (0 or -1) based on the current focused state.
     *
     * The `id` is generated at render time so the reactive tabindex getter can reference
     * it in its closure. For controlled mode, always provide an explicit `id`.
     */
    item(itemOptions?: RovingFocusItemOptions) {
        // id generated at render time so the reactive getter can reference it in its closure
        const id = itemOptions?.id ?? crypto.randomUUID();
        const getTabIndex = () => (this.focused === id ? 0 : -1);

        return {
            id,
            get tabindex() {
                return getTabIndex();
            },
            [this.#itemAttachmentKey]: (node: HTMLElement) => {
                // node.id is already set by Svelte from the returned `id` prop
                this.#items.set(id, { node, disabled: itemOptions?.disabled });

                // Defer first-item init to let all items mount in DOM order
                queueMicrotask(() => {
                    if (this.focused) return;
                    const first = this.#getItems().find(([, v]) => !v.disabled);
                    if (first) this.focused = first[0];
                });

                const onKeydown = (e: KeyboardEvent) => {
                    const keys = this.#getNavigationKeys();
                    if (!keys.includes(e.key)) return;

                    e.preventDefault();
                    const items = this.#getItems().filter(([, v]) => !v.disabled);
                    if (items.length === 0) return;

                    const currentIndex = items.findIndex(([itemId]) => itemId === id);
                    const nextIndex = this.#getNextIndex(currentIndex, e.key, items.length);

                    if (nextIndex === -1) return;
                    this.#moveFocus(items[nextIndex][0]);
                };

                // Covers Tab navigation AND arrow keys (via node.focus() in #moveFocus)
                const onFocus = () => {
                    this.focused = id;
                    this.#options.onFocusedChange?.(id);
                };

                node.addEventListener('keydown', onKeydown);
                node.addEventListener('focus', onFocus);

                return () => {
                    this.#items.delete(id);
                    node.removeEventListener('keydown', onKeydown);
                    node.removeEventListener('focus', onFocus);

                    if (this.focused !== id) return;
                    this.focused = null;
                    const first = this.#getItems().find(([, v]) => !v.disabled);
                    if (first) {
                        this.focused = first[0];
                        this.#options.onFocusedChange?.(first[0]);
                    }
                };
            }
        };
    }

    /** Returns registered items sorted by DOM order. */
    #getItems(): [string, { node: HTMLElement; disabled?: boolean }][] {
        return [...this.#items.entries()].sort(([, a], [, b]) =>
            a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
        );
    }

    #getNavigationKeys(): string[] {
        return getNavigationKeys(this.#options.orientation ?? 'horizontal');
    }

    #getNextIndex(current: number, key: string, total: number): number {
        return getNextIndex(current, key, total, this.#options.loop);
    }
}
