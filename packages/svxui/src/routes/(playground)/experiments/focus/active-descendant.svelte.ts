import type { NavigationOrientation } from '$lib/shared.types.js';
import { createAttachmentKey } from 'svelte/attachments';
import { getNavigationKeys, getNextIndex } from './keyboard-nav.js';

/**
 * Options for the `ActiveDescendant` class.
 * Supports controlled mode by passing getter/setter accessors on `highlighted`.
 */
export type ActiveDescendantOptions = {
    /**
     * The id of the currently highlighted item.
     * Pass a getter/setter for controlled mode:
     * `{ get highlighted() { return val }, set highlighted(v) { val = v } }`
     */
    highlighted?: string | null | undefined;
    /** Called whenever the highlighted item changes (navigation only, not Enter/Space). */
    onHighlight?: (item: string | null | undefined) => void;
    /** Called when the user confirms a selection via Enter, Space (non-text elements), or click. */
    onSelect?: (id: string) => void;
    /** Arrow key directions to enable. Defaults to `'vertical'`. */
    orientation?: NavigationOrientation;
    /** Whether navigation wraps around at the edges. Defaults to `true`. */
    loop?: boolean;
};

/** Options passed to `ActiveDescendant.item()`. */
export type ActiveDescendantItemOptions = {
    /** Stable id used as the DOM `id` attribute and key in `aria-activedescendant`. */
    id?: string;
    /** Disabled items are skipped during keyboard navigation. */
    disabled?: boolean;
};

/**
 * Implements the `aria-activedescendant` keyboard navigation pattern.
 *
 * The focus container (e.g. an `<input>`) keeps DOM focus at all times.
 * Keyboard arrows move a virtual cursor between items via `aria-activedescendant`.
 * Suitable for combobox, select, and command palette patterns.
 *
 * Usage:
 * ```svelte
 * <input {...ad.focus()} />
 * <li {...ad.item({ id: item.id })} />
 * ```
 */
export class ActiveDescendant {
    #options: ActiveDescendantOptions;
    #items = new Map<string, { node: HTMLElement; disabled?: boolean }>();
    #internalState = $state<string | null | undefined>();
    /** Tracks whether the focus container currently has DOM focus. */
    #focused = $state(false);
    /** Reference to the focus container node, used to restore focus on item click. */
    #focusEl: HTMLElement | null = null;
    #focusAttachmentKey = createAttachmentKey();
    #itemAttachmentKey = createAttachmentKey();

    constructor(options: ActiveDescendantOptions = {}) {
        this.#options = options;
    }

    /** The id of the currently highlighted item. Reactive in controlled and uncontrolled modes. */
    get highlighted(): string | null | undefined {
        return this.#options.highlighted ?? this.#internalState;
    }

    set highlighted(value: string | null | undefined) {
        if ('highlighted' in this.#options) {
            this.#options.highlighted = value;
        } else {
            this.#internalState = value;
        }
    }

    /** Highlights an item by id. No-op if the id is not registered or the item is disabled. */
    activate(id?: string | null | undefined): void {
        if (!id) return;

        const current = this.#items.get(id);
        if (!current?.node || current?.disabled) return;

        this.#setHighlight(current.node.id);
    }

    /**
     * Clears the highlight.
     * If `id` is provided, only clears if it matches the currently highlighted item —
     * prevents an unmounting non-active item from clearing the active one.
     */
    deactivate(id?: string | null | undefined): void {
        if (id !== undefined && id !== this.highlighted) return;
        this.#setHighlight(null);
    }

    /** Returns `true` if the given id is the currently highlighted item. Reactive. */
    isActive(id: string): boolean {
        return this.highlighted === id;
    }

    /**
     * Returns props to spread on the focus container (e.g. `<input>`, `<div role="combobox">`).
     * Manages `aria-activedescendant`, keyboard navigation, and focus/blur state.
     *
     * Enter is always prevented (no form submit). Space is only prevented on non-text elements.
     * Neither triggers `onHighlight` — the consumer handles selection via their own keydown.
     */
    focus() {
        const getActivedescendant = () => (this.#focused ? (this.highlighted ?? undefined) : undefined);

        return {
            tabindex: 0,
            get 'aria-activedescendant'() {
                return getActivedescendant();
            },
            [this.#focusAttachmentKey]: (node: HTMLElement) => {
                this.#focusEl = node;
                const isTextInput = node.tagName === 'INPUT' || node.tagName === 'TEXTAREA';

                const onKeydown = (e: KeyboardEvent) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        if (this.highlighted) this.#options.onSelect?.(this.highlighted);
                        return;
                    }
                    if (e.key === ' ' && !isTextInput) {
                        e.preventDefault();
                        if (this.highlighted) this.#options.onSelect?.(this.highlighted);
                        return;
                    }

                    const keys = this.#getNavigationKeys();
                    if (!keys.includes(e.key)) return;

                    e.preventDefault();
                    const items = this.#getItems().filter(([, v]) => !v.disabled);
                    if (items.length === 0) return;

                    const currentIndex = items.findIndex(([id]) => id === this.highlighted);
                    const nextIndex = this.#getNextIndex(currentIndex, e.key, items.length);

                    if (nextIndex === -1) return;
                    const [nextId, { node: nextNode }] = items[nextIndex];

                    this.activate(nextId);
                    nextNode.scrollIntoView({ block: 'nearest' });
                };

                const onFocus = () => {
                    this.#focused = true;
                    if (!this.highlighted) {
                        const first = this.#getItems().find(([, v]) => !v.disabled);
                        if (first) this.#setHighlight(first[0]);
                    }
                };

                const onBlur = () => {
                    this.#focused = false;
                };

                node.addEventListener('keydown', onKeydown);
                node.addEventListener('focus', onFocus);
                node.addEventListener('blur', onBlur);

                return () => {
                    node.removeEventListener('keydown', onKeydown);
                    node.removeEventListener('focus', onFocus);
                    node.removeEventListener('blur', onBlur);
                };
            }
        } as const;
    }

    /**
     * Returns props to spread on each option element.
     * Registers the item for keyboard navigation and handles mouse interaction.
     * `mousedown` is used instead of `click` to keep focus on the container.
     */
    item(itemOptions?: ActiveDescendantItemOptions) {
        return {
            tabindex: -1,
            role: 'option',
            'aria-disabled': itemOptions?.disabled,
            [this.#itemAttachmentKey]: (node: HTMLElement) => {
                const id = node.id || itemOptions?.id || crypto.randomUUID();
                node.id = id;
                this.#items.set(id, { node, ...itemOptions });

                const onMousedown = (e: MouseEvent) => {
                    e.preventDefault(); // prevent item from stealing focus
                    this.#focusEl?.focus(); // ensure container has focus
                    this.activate(id);
                    this.#options.onSelect?.(id);
                };

                node.addEventListener('mousedown', onMousedown);

                return () => {
                    this.#items.delete(id);
                    this.deactivate(id);

                    node.removeEventListener('mousedown', onMousedown);
                };
            }
        } as const;
    }

    #setHighlight(id?: string | null | undefined): void {
        if (id) {
            this.highlighted = id;
            this.#options.onHighlight?.(id);
        } else {
            this.highlighted = null;
            this.#options.onHighlight?.(null);
        }
    }

    /** Returns registered items sorted by DOM order. */
    #getItems(): [string, { node: HTMLElement; disabled?: boolean }][] {
        return [...this.#items.entries()].sort(([, a], [, b]) => {
            return a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
        });
    }

    #getNavigationKeys(): string[] {
        return getNavigationKeys(this.#options.orientation);
    }

    #getNextIndex(current: number, key: string, total: number): number {
        return getNextIndex(current, key, total, this.#options.loop);
    }
}
