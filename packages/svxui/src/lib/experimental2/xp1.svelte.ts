// ui-core.ts
// Svelte 5 rune-oriented headless architecture
// Attachment-based capability system
//
// OBJECTIFS
// --------------------------------------------------
// - zéro héritage
// - zéro mixin
// - zéro classes
// - composable
// - capability oriented
// - DOM-native
// - attachment-first
// - idiomatique Svelte 5
//
// ARCHITECTURE
// --------------------------------------------------
// 1. Node layer
// 2. Capability layer
// 3. Collection layer
// 4. Composition layer
//
// NOTE
// --------------------------------------------------
// Ceci est une fondation architecturale.
// Pas une lib production-ready.

import { createAttachmentKey } from 'svelte/attachments';

// ============================================================
// TYPES
// ============================================================

type Cleanup = () => void;
type Attachment = (node: HTMLElement) => void | Cleanup;
type Attrs = Record<string | symbol, unknown>;
type State = Record<string, unknown>;

const ATTACH = createAttachmentKey();

// ============================================================
// HELPERS
// ============================================================

function mergeAttrs(...sources: Attrs[]): Attrs {
    return Object.assign({}, ...sources);
}

function chain(...cleanups: (void | Cleanup)[]): Cleanup {
    return () => {
        for (const cleanup of cleanups) {
            cleanup?.();
        }
    };
}

// ============================================================
// NODE LAYER
// ============================================================

let NODE_ID = 0;

export type UINode = ReturnType<typeof createNode>;

export function createNode() {
    const id = `ui-${++NODE_ID}`;
    const state = $state<State>({});
    const attrs = $state<Attrs>({});
    const attachmentsKey = createAttachmentKey();
    const attachments: Attachment[] = [];
    let ref = $state<HTMLElement | null>(null);

    function attach(attachment: Attachment) {
        attachments.push(attachment);

        attrs[attachmentsKey] = (node: HTMLElement) => {
            ref = node;
            const cleanups = attachments.map((a) => a(node));
            return chain(...cleanups);
        };
    }

    function setAttrs(next: Attrs) {
        Object.assign(attrs, next);
    }

    return {
        id,
        state,
        attrs,
        attach,
        setAttrs,
        get ref() {
            return ref;
        }
    };
}

// ============================================================
// CAPABILITY LAYER
// ============================================================

export function useFocusable(node: UINode) {
    node.state.focused = false;

    node.setAttrs({
        tabindex: 0
    });

    node.attach((el) => {
        const onFocus = () => (node.state.focused = true);
        const onBlur = () => (node.state.focused = false);

        el.addEventListener('focus', onFocus);
        el.addEventListener('blur', onBlur);

        return () => {
            el.removeEventListener('focus', onFocus);
            el.removeEventListener('blur', onBlur);
        };
    });

    return node;
}

export function useHoverable(node: UINode) {
    node.state.hovered = false;

    node.attach((el) => {
        const onEnter = () => (node.state.hovered = true);
        const onLeave = () => (node.state.hovered = false);

        el.addEventListener('pointerenter', onEnter);
        el.addEventListener('pointerleave', onLeave);

        return () => {
            el.removeEventListener('pointerenter', onEnter);
            el.removeEventListener('pointerleave', onLeave);
        };
    });

    return node;
}

export function usePressable(node: UINode) {
    node.state.pressed = false;

    node.attach((el) => {
        const onDown = () => (node.state.pressed = true);
        const onUp = () => (node.state.pressed = false);

        el.addEventListener('pointerdown', onDown);
        window.addEventListener('pointerup', onUp);

        return () => {
            el.removeEventListener('pointerdown', onDown);
            window.removeEventListener('pointerup', onUp);
        };
    });

    return node;
}

export function useSelectable(node: UINode) {
    node.state.selected = false;

    node.select = () => (node.state.selected = true);
    node.unselect = () => (node.state.selected = false);
    node.toggle = () => (node.state.selected = !node.state.selected);

    $effect(() => {
        node.attrs['aria-selected'] = Boolean(node.state.selected);
    });

    return node;
}

export function useDisabled(node: UINode) {
    node.state.disabled = false;

    $effect(() => {
        const disabled = Boolean(node.state.disabled);

        node.attrs['aria-disabled'] = disabled;
        node.attrs['data-disabled'] = disabled ? '' : undefined;

        if (disabled) {
            node.attrs['tabindex'] = -1;
        }
    });

    return node;
}

// ============================================================
// COLLECTION LAYER
// ============================================================

export type Collection = ReturnType<typeof createCollection>;

export function createCollection() {
    const items = $state<UINode[]>([]);

    let activeIndex = $state(0);

    function register(node: UINode) {
        items.push(node);

        return () => {
            const index = items.indexOf(node);
            if (index >= 0) {
                items.splice(index, 1);
            }
        };
    }

    function next() {
        if (!items.length) return;
        activeIndex = (activeIndex + 1) % items.length;
        items[activeIndex]?.ref?.focus();
    }

    function prev() {
        if (!items.length) return;
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        items[activeIndex]?.ref?.focus();
    }

    return {
        items,

        get activeIndex() {
            return activeIndex;
        },

        register,

        next,

        prev
    };
}

// ============================================================
// GROUP CAPABILITIES
// ============================================================

export function useRovingFocus(collection: Collection) {
    $effect(() => {
        collection.items.forEach((item, index) => {
            item.attrs.tabindex = index === collection.activeIndex ? 0 : -1;
        });
    });

    return collection;
}

export function useKeyboardNavigation(collection: Collection) {
    function attachKeyboard(item: UINode) {
        item.attach((el) => {
            const onKeyDown = (e: KeyboardEvent) => {
                switch (e.key) {
                    case 'ArrowDown':
                    case 'ArrowRight':
                        e.preventDefault();
                        collection.next();
                        break;

                    case 'ArrowUp':
                    case 'ArrowLeft':
                        e.preventDefault();
                        collection.prev();
                        break;
                }
            };

            el.addEventListener('keydown', onKeyDown);

            return () => {
                el.removeEventListener('keydown', onKeyDown);
            };
        });
    }

    $effect(() => {
        collection.items.forEach(attachKeyboard);
    });

    return collection;
}

export function useSingleSelection(collection: Collection) {
    function select(node: UINode) {
        for (const item of collection.items) {
            item.state.selected = false;
        }

        node.state.selected = true;
    }

    function attachSelection(item: UINode) {
        item.attach((el) => {
            const onClick = () => {
                select(item);
            };

            el.addEventListener('click', onClick);

            return () => {
                el.removeEventListener('click', onClick);
            };
        });
    }

    $effect(() => {
        collection.items.forEach(attachSelection);
    });

    return collection;
}

// ============================================================
// COMPOSITION LAYER
// ============================================================

export function createTabs() {
    const collection = createCollection();

    useRovingFocus(collection);

    useKeyboardNavigation(collection);

    useSingleSelection(collection);

    function createTab() {
        const node = createNode();

        useFocusable(node);
        useSelectable(node);
        usePressable(node);

        collection.register(node);

        return node;
    }

    return {
        collection,

        createTab
    };
}

// ============================================================
// TOOLTIP EXAMPLE
// ============================================================

export function createTooltip() {
    const trigger = createNode();

    const content = createNode();

    let open = $derived(false);

    useHoverable(trigger);
    useFocusable(trigger);

    useHoverable(content);

    $effect(() => {
        open =
            Boolean(trigger.state.hovered) ||
            Boolean(trigger.state.focused) ||
            Boolean(content.state.hovered);
    });

    $effect(() => {
        trigger.attrs['aria-expanded'] = open;
        content.attrs.hidden = !open;
    });

    return {
        get open() {
            return open;
        },
        trigger,
        content
    };
}

// ============================================================
// COMPOSITION HELPER
// ============================================================

export function compose<T>(initial: T, ...fns: ((x: T) => T)[]): T {
    return fns.reduce((acc, fn) => fn(acc), initial);
}

// ============================================================
// SVELTE USAGE
// ============================================================

/*

<script lang="ts">
  import {
    createTabs
  } from "./ui-core";

  const tabs = createTabs();

  const tab1 = tabs.createTab();
  const tab2 = tabs.createTab();
  const tab3 = tabs.createTab();
</script>

<button {...tab1.props}>
  Tab 1
</button>

<button {...tab2.props}>
  Tab 2
</button>

<button {...tab3.props}>
  Tab 3
</button>

*/
