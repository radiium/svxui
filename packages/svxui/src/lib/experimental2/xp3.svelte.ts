// xp3.svelte.ts
// Architecture hybride XP1 + XP2
//
// Design :
//  - UINode     : unité réactive de base (state $state + props $derived.by)
//  - Capability : auto-contenue — possède state, events ET props
//                 retourne des accesseurs typés (pas de mutation de type)
//  - Collection : coordonne N nœuds, navigate via node.ref?.focus()
//  - Pattern    : compose des capabilities, ajoute les props ARIA contextuels
//                 (ajoutés après les capabilities → priorité via Object.assign)
//
// Réactivité :
//  props = $derived.by() qui lit les $state via les prop getters.
//  Zéro $effect dans les capabilities.
//  Dans le template, {...node.props} est réactif car $derived lit les $state.

import { createAttachmentKey } from 'svelte/attachments';

// ============================================================
// TYPES INTERNES
// ============================================================

type Cleanup = () => void;
type Attachment = (el: HTMLElement) => void | Cleanup;
type PropGetter = () => Record<string, unknown>;

// ============================================================
// NODE LAYER
// ============================================================

let _uid = 0;

export interface UINode {
    readonly id: string;
    readonly state: Record<string, unknown>;
    readonly props: Record<string, unknown>;
    readonly ref: HTMLElement | null;
    addProps(getter: PropGetter): void;
    attach(attachment: Attachment): void;
}

export function createNode(): UINode {
    const id = `ui-${++_uid}`;
    const state = $state<Record<string, unknown>>({});

    // $state array : addProps appelé après le premier rendu sera correctement tracké
    const _propGetters = $state<PropGetter[]>([]);
    const _attachments: Attachment[] = [];
    const _attachKey = createAttachmentKey();
    let _ref = $state<HTMLElement | null>(null);

    // Référence stable — ne recrée pas de fonction à chaque run du $derived
    const _attachFn = (el: HTMLElement): Cleanup => {
        _ref = el;
        const cleanups = _attachments.map((a) => a(el));
        return () => {
            for (const c of cleanups) c?.();
        };
    };

    // Réactif : se recalcule quand les $state lus dans les getters changent
    const _props = $derived.by(() => {
        const result: Record<string, unknown> = {};
        for (const getter of _propGetters) Object.assign(result, getter());
        result[_attachKey] = _attachFn;
        return result;
    });

    return {
        id,
        state,
        get ref() {
            return _ref;
        },
        get props() {
            return _props;
        },
        addProps(getter) {
            _propGetters.push(getter);
        },
        attach(attachment) {
            _attachments.push(attachment);
        }
    };
}

// ============================================================
// CAPABILITIES
// ============================================================
//
// Chaque capability :
//  1. Initialise les clés de state qu'elle gère
//  2. Enregistre ses prop getters (lisent $state → réactifs)
//  3. Enregistre ses event handlers via attach()
//  4. Retourne un accesseur typé (readonly state + méthodes)

export function useFocusable(node: UINode) {
    node.state.focused = false;
    // tabindex 0 par défaut ; -1 si state.disabled (posé par useDisabled)
    node.addProps(() => ({ tabindex: node.state.disabled ? -1 : 0 }));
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
    return {
        get focused() {
            return Boolean(node.state.focused);
        }
    };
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
    return {
        get hovered() {
            return Boolean(node.state.hovered);
        }
    };
}

export function usePressable(node: UINode) {
    node.state.pressed = false;
    node.addProps(() => ({ 'data-pressed': node.state.pressed ? '' : undefined }));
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
    return {
        get pressed() {
            return Boolean(node.state.pressed);
        }
    };
}

export function useSelectable(node: UINode) {
    node.state.selected = false;
    node.addProps(() => ({
        'aria-selected': node.state.selected ? true : undefined,
        'data-selected': node.state.selected ? '' : undefined
    }));
    return {
        get selected() {
            return Boolean(node.state.selected);
        },
        select() {
            node.state.selected = true;
        },
        unselect() {
            node.state.selected = false;
        },
        toggle() {
            node.state.selected = !node.state.selected;
        }
    };
}

// Ne pose pas tabindex : c'est useFocusable qui lit state.disabled pour ça
export function useDisabled(node: UINode) {
    node.state.disabled = false;
    node.addProps(() => ({
        'aria-disabled': node.state.disabled ? true : undefined,
        'data-disabled': node.state.disabled ? '' : undefined
    }));
    return {
        get disabled() {
            return Boolean(node.state.disabled);
        },
        disable() {
            node.state.disabled = true;
        },
        enable() {
            node.state.disabled = false;
        }
    };
}

// ============================================================
// COLLECTION LAYER
// ============================================================

export interface CollectionMember {
    readonly node: UINode;
    readonly disabled?: boolean;
}

export function createCollection<T extends CollectionMember>(opts: { loop?: boolean } = {}) {
    const loop = opts.loop ?? true;
    let items = $state<T[]>([]);
    let activeIndex = $state(0);

    function navigate(direction: 'next' | 'prev' | 'first' | 'last') {
        const available = items.filter((i) => !i.disabled);
        if (!available.length) return;

        const current = available.find((i) => i.node.ref === document.activeElement);
        const ci = current ? available.indexOf(current) : -1;

        let ti: number;
        switch (direction) {
            case 'first':
                ti = 0;
                break;
            case 'last':
                ti = available.length - 1;
                break;
            case 'next':
                if (ci === -1) ti = 0;
                else if (ci === available.length - 1) ti = loop ? 0 : ci;
                else ti = ci + 1;
                break;
            case 'prev':
                if (ci === -1) ti = available.length - 1;
                else if (ci === 0) ti = loop ? available.length - 1 : 0;
                else ti = ci - 1;
                break;
        }

        const target = available[ti];
        if (target) {
            target.node.ref?.focus(); // .ref, pas .el (fix XP1)
            activeIndex = items.indexOf(target);
        }
    }

    return {
        get items() {
            return items;
        },
        get activeIndex() {
            return activeIndex;
        },
        setActive(index: number) {
            activeIndex = index;
        },
        navigate,
        register(item: T): Cleanup {
            items = [...items, item];
            return () => {
                items = items.filter((i) => i !== item);
            };
        }
    };
}

// ============================================================
// PATTERNS
// ============================================================

// --- createTabs ---

export interface TabsOptions {
    defaultValue?: string;
    orientation?: 'horizontal' | 'vertical';
    loop?: boolean;
    activationMode?: 'automatic' | 'manual';
}

export function createTabs(opts: TabsOptions = {}) {
    const orientation = opts.orientation ?? 'horizontal';
    const autoActivate = opts.activationMode !== 'manual';

    type TabMember = CollectionMember & {
        value: string;
        selectable: ReturnType<typeof useSelectable>;
        focusable: ReturnType<typeof useFocusable>;
    };

    const collection = createCollection<TabMember>({ loop: opts.loop });
    let hasDefault = false;

    function selectMember(member: TabMember) {
        for (const other of collection.items) other.selectable.unselect();
        member.selectable.select();
        collection.setActive(collection.items.indexOf(member));
    }

    function createTab(tabOpts: { value: string; disabled?: boolean }) {
        const node = createNode();
        const selectable = useSelectable(node);
        const focusable = useFocusable(node);
        if (tabOpts.disabled) node.state.disabled = true;

        const member: TabMember = {
            node,
            value: tabOpts.value,
            disabled: tabOpts.disabled,
            selectable,
            focusable
        };

        const unregister = collection.register(member);

        // Props ARIA contextuels — ajoutés APRÈS les capabilities → prennent priorité
        // Le tabindex roving est réactif : lit collection.activeIndex ($state)
        const panelId = `tabpanel-${tabOpts.value}`;
        node.addProps(() => ({
            role: 'tab',
            tabindex: collection.items.indexOf(member) === collection.activeIndex ? 0 : -1,
            'aria-controls': panelId,
            'data-value': tabOpts.value,
            'data-state': selectable.selected ? 'active' : 'inactive'
        }));

        // Sélection initiale — auto-sélectionne le premier si pas de defaultValue
        const isDefault = opts.defaultValue ? opts.defaultValue === tabOpts.value : !hasDefault;

        if (isDefault && !tabOpts.disabled) {
            selectable.select();
            collection.setActive(collection.items.indexOf(member));
            hasDefault = true;
        }

        node.attach((el) => {
            const nextKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
            const prevKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';

            function activateFocused() {
                const focused = collection.items.find((i) => i.node.ref === document.activeElement);
                if (focused) selectMember(focused);
            }

            function handleClick() {
                if (member.disabled) return;
                selectMember(member);
            }

            function handleKeydown(e: KeyboardEvent) {
                switch (e.key) {
                    case nextKey:
                        e.preventDefault();
                        collection.navigate('next');
                        if (autoActivate) activateFocused();
                        break;
                    case prevKey:
                        e.preventDefault();
                        collection.navigate('prev');
                        if (autoActivate) activateFocused();
                        break;
                    case 'Home':
                        e.preventDefault();
                        collection.navigate('first');
                        break;
                    case 'End':
                        e.preventDefault();
                        collection.navigate('last');
                        break;
                    case 'Enter':
                    case ' ':
                        e.preventDefault();
                        handleClick();
                        break;
                }
            }

            el.addEventListener('click', handleClick);
            el.addEventListener('keydown', handleKeydown);

            return () => {
                el.removeEventListener('click', handleClick);
                el.removeEventListener('keydown', handleKeydown);
                unregister();
            };
        });

        // panel() est appelé directement dans le template → réactif
        // (Svelte 5 traque les lectures $state dans l'expression du template)
        function panel() {
            return {
                id: panelId,
                role: 'tabpanel' as const,
                tabindex: 0,
                'aria-labelledby': node.id,
                'data-value': tabOpts.value,
                'data-state': selectable.selected ? 'active' : 'inactive',
                hidden: selectable.selected ? undefined : (true as const)
            };
        }

        return { node, selectable, panel };
    }

    return {
        collection,
        createTab,
        root: () => ({
            'data-tabs': '',
            'data-orientation': orientation
        }),
        tabList: () => ({
            role: 'tablist' as const,
            'aria-orientation': orientation
        })
    };
}

// --- createAccordion ---

export interface AccordionOptions {
    type?: 'single' | 'multiple';
    loop?: boolean;
}

export function createAccordion(opts: AccordionOptions = {}) {
    const type = opts.type ?? 'single';

    type AccordionMember = CollectionMember & {
        value: string;
        selectable: ReturnType<typeof useSelectable>;
    };

    const collection = createCollection<AccordionMember>({ loop: opts.loop });

    function createItem(itemOpts: { value: string; disabled?: boolean; defaultOpen?: boolean }) {
        const node = createNode();
        const selectable = useSelectable(node);
        useFocusable(node);
        if (itemOpts.disabled) node.state.disabled = true;

        const member: AccordionMember = {
            node,
            value: itemOpts.value,
            disabled: itemOpts.disabled,
            selectable
        };

        const unregister = collection.register(member);
        if (itemOpts.defaultOpen) selectable.select();

        const panelId = `accordion-panel-${itemOpts.value}`;

        node.addProps(() => ({
            type: 'button',
            'aria-expanded': selectable.selected,
            'aria-controls': panelId,
            'data-value': itemOpts.value,
            'data-state': selectable.selected ? 'open' : 'closed'
        }));

        node.attach((el) => {
            function handleClick() {
                if (member.disabled) return;
                if (type === 'single') {
                    if (selectable.selected) return; // déjà ouvert en single → pas de fermeture
                    for (const other of collection.items) {
                        if (other !== member) other.selectable.unselect();
                    }
                    selectable.select();
                } else {
                    selectable.toggle();
                }
            }

            function handleKeydown(e: KeyboardEvent) {
                if (member.disabled) return;
                switch (e.key) {
                    case 'Enter':
                    case ' ':
                        e.preventDefault();
                        handleClick();
                        break;
                    case 'ArrowDown':
                        e.preventDefault();
                        collection.navigate('next');
                        break;
                    case 'ArrowUp':
                        e.preventDefault();
                        collection.navigate('prev');
                        break;
                    case 'Home':
                        e.preventDefault();
                        collection.navigate('first');
                        break;
                    case 'End':
                        e.preventDefault();
                        collection.navigate('last');
                        break;
                }
            }

            el.addEventListener('click', handleClick);
            el.addEventListener('keydown', handleKeydown);

            return () => {
                el.removeEventListener('click', handleClick);
                el.removeEventListener('keydown', handleKeydown);
                unregister();
            };
        });

        function panel() {
            return {
                id: panelId,
                role: 'region' as const,
                'aria-labelledby': node.id,
                'data-value': itemOpts.value,
                'data-state': selectable.selected ? 'open' : 'closed',
                hidden: selectable.selected ? undefined : (true as const)
            };
        }

        return { node, selectable, panel };
    }

    return {
        collection,
        createItem,
        root: () => ({
            'data-accordion': '',
            'data-type': type
        })
    };
}

// --- createTooltip ---

export interface TooltipOptions {
    openDelay?: number;
    closeDelay?: number;
    disabled?: boolean;
}

export function createTooltip(opts: TooltipOptions = {}) {
    const openDelay = opts.openDelay ?? 700;
    const closeDelay = opts.closeDelay ?? 300;

    const trigger = createNode();
    let open = $state(false);

    const contentId = `tooltip-${++_uid}`;

    trigger.addProps(() => ({
        'aria-describedby': open ? contentId : undefined,
        'data-state': open ? 'open' : 'closed'
    }));

    let openTimer: ReturnType<typeof setTimeout>;
    let closeTimer: ReturnType<typeof setTimeout>;

    function scheduleOpen() {
        clearTimeout(closeTimer);
        openTimer = setTimeout(() => (open = true), openDelay);
    }
    function scheduleClose() {
        clearTimeout(openTimer);
        closeTimer = setTimeout(() => (open = false), closeDelay);
    }

    trigger.attach((el) => {
        if (opts.disabled) return;
        el.addEventListener('mouseenter', scheduleOpen);
        el.addEventListener('mouseleave', scheduleClose);
        el.addEventListener('focus', scheduleOpen);
        el.addEventListener('blur', scheduleClose);
        return () => {
            clearTimeout(openTimer);
            clearTimeout(closeTimer);
            el.removeEventListener('mouseenter', scheduleOpen);
            el.removeEventListener('mouseleave', scheduleClose);
            el.removeEventListener('focus', scheduleOpen);
            el.removeEventListener('blur', scheduleClose);
        };
    });

    return {
        get open() {
            return open;
        },
        trigger,
        content: () => ({
            id: contentId,
            role: 'tooltip' as const,
            'data-state': open ? 'open' : 'closed',
            hidden: open ? undefined : (true as const)
        })
    };
}

// ============================================================
// USAGE EXAMPLE
// ============================================================

/*

--- Tabs ---

<script lang="ts">
  import { createTabs } from './xp3.svelte';

  const tabs = createTabs({ defaultValue: 'tab-1' });
  const t1 = tabs.createTab({ value: 'tab-1' });
  const t2 = tabs.createTab({ value: 'tab-2' });
  const t3 = tabs.createTab({ value: 'tab-3', disabled: true });
</script>

<div {...tabs.root()}>
  <div {...tabs.tabList()}>
    <button {...t1.node.props}>Tab 1</button>
    <button {...t2.node.props}>Tab 2</button>
    <button {...t3.node.props}>Tab 3</button>
  </div>
  <div {...t1.panel()}>Panel 1</div>
  <div {...t2.panel()}>Panel 2</div>
  <div {...t3.panel()}>Panel 3</div>
</div>


--- Accordion ---

<script lang="ts">
  import { createAccordion } from './xp3.svelte';

  const accordion = createAccordion({ type: 'single' });
  const a1 = accordion.createItem({ value: 'a', defaultOpen: true });
  const a2 = accordion.createItem({ value: 'b' });
</script>

<div {...accordion.root()}>
  <div>
    <button {...a1.node.props}>Section A</button>
    <div {...a1.panel()}>Contenu A</div>
  </div>
  <div>
    <button {...a2.node.props}>Section B</button>
    <div {...a2.panel()}>Contenu B</div>
  </div>
</div>


--- Tooltip ---

<script lang="ts">
  import { createTooltip } from './xp3.svelte';

  const tooltip = createTooltip({ openDelay: 500 });
</script>

<button {...tooltip.trigger.props}>Hover me</button>
<div {...tooltip.content()}>Je suis un tooltip</div>

*/
