/**
 * blocks.svelte.ts
 *
 * Système de blocs composables pour Svelte 5 (runes).
 *
 * Architecture en 3 couches :
 *  1. Utilitaires        — types partagés, génération d'IDs
 *  2. Primitives         — createToggleable, createGroup
 *  3. Patterns           — createDisclosure, createAccordion,
 *                          createToggleGroup, createTabs, createTooltip
 *
 * Philosophie :
 *  - Chaque primitive/pattern retourne un objet de fonctions qui produisent
 *    des attributs HTML typés. On les spread directement sur les éléments :
 *      <button {...trigger()}>
 *  - Les attachments Svelte 5 ({ @attach … }) sont utilisés pour tout ce
 *    qui nécessite un accès au nœud DOM (focus management, cleanup).
 *  - Zéro préprocesseur, zéro magie — juste des fonctions et des runes.
 */

import { createAttachmentKey, type Attachment } from 'svelte/attachments';
import type { HTMLAttributes } from 'svelte/elements';

// ============================================================
// 1. UTILITAIRES
// ============================================================

/** Compteur global pour générer des IDs uniques et stables (SSR-safe). */
let _counter = 0;
function uid(prefix = 'choco'): string {
    return `${prefix}-${++_counter}`;
}

/**
 * Types d'attributs HTML communs que nos fonctions retournent.
 * Svelte accepte ces types dans un spread {...attrs}.
 */
export type Attrs = Record<string, string | number | boolean | undefined | null>;

/**
 * Un AttachFn est une fonction d'attachment Svelte 5.
 * Elle sera passée à {@attach fn} et reçoit le nœud DOM au mount.
 * On l'inclut dans les objets d'attributs sous la clé `[ATTACH]`.
 *
 * Usage :
 *   const t = trigger();
 *   <button {...t} {@attach t[ATTACH]?.()}>
 *
 * Ou via le helper `withAttach` qui retourne un objet spreadable
 * contenant les attributs + l'attachment groupé.
 */
export const ATTACH = createAttachmentKey();

export type AttachableAttrs = Attrs & HTMLAttributes<HTMLDivElement>;

// ============================================================
// 2. PRIMITIVES
// ============================================================

// ------------------------------------------------------------
// 2.1  createToggleable
// ------------------------------------------------------------

export interface ToggleableOptions {
    /** État initial. Défaut : false. */
    defaultActive?: boolean;
    /** Empêche tout changement d'état. */
    disabled?: boolean;
}

export interface Toggleable {
    /** État courant (réactif). */
    readonly active: boolean;
    /** Inverse l'état. */
    toggle(): void;
    /** Force l'état actif. */
    activate(): void;
    /** Force l'état inactif. */
    deactivate(): void;
    /** Setter interne (utilisé par les patterns parents). */
    _set(value: boolean): void;
}

/**
 * Primitive : gère un état binaire actif / inactif.
 *
 * @example
 *   const t = createToggleable({ defaultActive: false });
 *   <button onclick={t.toggle} aria-pressed={t.active}>Click</button>
 */
export function createToggleable(opts: ToggleableOptions = {}): Toggleable {
    let active = $state(opts.defaultActive ?? false);

    return {
        get active() {
            return active;
        },
        toggle() {
            if (!opts.disabled) active = !active;
        },
        activate() {
            if (!opts.disabled) active = true;
        },
        deactivate() {
            if (!opts.disabled) active = false;
        },
        _set(value: boolean) {
            if (!opts.disabled) active = value;
        }
    };
}

// ------------------------------------------------------------
// 2.2  createGroup
// ------------------------------------------------------------

export interface GroupOptions {
    /**
     * 'single'   → un seul membre actif à la fois (accordion, tabs, radio).
     * 'multiple' → plusieurs membres peuvent être actifs simultanément.
     */
    type?: 'single' | 'multiple';
    /** Navigation clavier en boucle (après le dernier → premier). Défaut : true. */
    loop?: boolean;
    /** Orientation pour les touches fléchées. Défaut : 'vertical'. */
    orientation?: 'horizontal' | 'vertical';
}

export interface GroupMember {
    id: string;
    disabled?: boolean;
    /** Référence à la Toggleable sous-jacente (optionnel selon le pattern). */
    toggleable?: Toggleable;
    /** Nœud DOM du trigger focusable, résolu au mount via attachment. */
    _node?: HTMLElement;
}

export interface Group<T extends GroupMember> {
    /** Liste réactive des membres enregistrés. */
    readonly members: T[];
    /** Liste réactive des membres actuellement actifs. */
    readonly activeMembers: T[];
    /**
     * Enregistre un membre dans le groupe.
     * Retourne une fonction `unregister` à appeler au démontage.
     */
    register(member: T): () => void;
    /**
     * Active un membre (et désactive les autres si type='single').
     * Passe directement par la toggleable du membre.
     */
    activateMember(member: T): void;
    /** Navigation clavier entre les membres focusables. */
    navigate(direction: 'next' | 'prev' | 'first' | 'last'): void;
    /** Options résolues (lecture). */
    readonly options: Required<GroupOptions>;
}

/**
 * Primitive : coordonne N membres, gère la politique de sélection
 * et la navigation clavier.
 *
 * @example
 *   const group = createGroup({ type: 'single', orientation: 'vertical' });
 *   const item  = group.register({ id: uid() });
 */
export function createGroup<T extends GroupMember>(opts: GroupOptions = {}): Group<T> {
    const options: Required<GroupOptions> = {
        type: opts.type ?? 'single',
        loop: opts.loop ?? true,
        orientation: opts.orientation ?? 'vertical'
    };

    let members: T[] = $state([]);

    const activeMembers = $derived(members.filter((m) => m.toggleable?.active));

    function register(member: T): () => void {
        members = [...members, member];
        return () => {
            members = members.filter((m) => m.id !== member.id);
        };
    }

    function activateMember(member: T): void {
        if (member.disabled) return;

        if (options.type === 'single') {
            // Désactive tous les autres membres
            for (const m of members) {
                if (m.id !== member.id) {
                    m.toggleable?.deactivate();
                }
            }
        }
        member.toggleable?.activate();
    }

    function navigate(direction: 'next' | 'prev' | 'first' | 'last'): void {
        const focusable = members.filter((m) => !m.disabled && m._node);
        if (focusable.length === 0) return;

        const currentIndex = focusable.findIndex((m) => m._node === document.activeElement);

        let targetIndex: number;

        switch (direction) {
            case 'first':
                targetIndex = 0;
                break;
            case 'last':
                targetIndex = focusable.length - 1;
                break;
            case 'next':
                if (currentIndex === -1) {
                    targetIndex = 0;
                } else if (currentIndex === focusable.length - 1) {
                    targetIndex = options.loop ? 0 : currentIndex;
                } else {
                    targetIndex = currentIndex + 1;
                }
                break;
            case 'prev':
                if (currentIndex === -1) {
                    targetIndex = focusable.length - 1;
                } else if (currentIndex === 0) {
                    targetIndex = options.loop ? focusable.length - 1 : 0;
                } else {
                    targetIndex = currentIndex - 1;
                }
                break;
        }

        focusable[targetIndex]._node?.focus();
    }

    return {
        get members() {
            return members;
        },
        get activeMembers() {
            return activeMembers;
        },
        register,
        activateMember,
        navigate,
        options
    };
}

// ============================================================
// 3. PATTERNS
// ============================================================

// ------------------------------------------------------------
// 3.1  createDisclosure
//      Pattern : un trigger contrôle la visibilité d'un panel.
//      Ex : Disclosure, Popover, Menu simple.
// ------------------------------------------------------------

export interface DisclosureOptions {
    defaultOpen?: boolean;
    disabled?: boolean;
}

export interface Disclosure {
    /** État d'ouverture (réactif). */
    readonly open: boolean;
    open_(): void;
    close(): void;
    toggle(): void;
    /**
     * Attributs pour l'élément racine wrapper (optionnel).
     * Aucun comportement, juste un marqueur sémantique.
     */
    root(): Attrs;
    /**
     * Attributs + attachment pour le bouton déclencheur.
     * Spread sur le <button> ou tout élément focusable.
     */
    trigger(): AttachableAttrs;
    /**
     * Attributs pour le panneau contrôlé.
     * Spread sur le <div> ou tout élément de contenu.
     */
    panel(): Attrs;
}

/**
 * Pattern : Disclosure / Popover.
 * Un trigger ouvre/ferme un panel. Gère les IDs ARIA automatiquement.
 *
 * @example
 *   const d = createDisclosure();
 *
 *   <button {...d.trigger()} {@attach d.trigger()[ATTACH]?.()}>Toggle</button>
 *   <div {...d.panel()}>Contenu</div>
 */
export function createDisclosure(opts: DisclosureOptions = {}): Disclosure {
    const toggleable = createToggleable({
        defaultActive: opts.defaultOpen ?? false,
        disabled: opts.disabled
    });

    // IDs stables générés une seule fois
    const triggerId = uid('disclosure-trigger');
    const panelId = uid('disclosure-panel');

    return {
        get open() {
            return toggleable.active;
        },
        open_() {
            toggleable.activate();
        },
        close() {
            toggleable.deactivate();
        },
        toggle() {
            toggleable.toggle();
        },

        root(): Attrs {
            return {
                'data-disclosure': '',
                'data-state': toggleable.active ? 'open' : 'closed'
            };
        },

        trigger(): AttachableAttrs {
            return {
                id: triggerId,
                type: 'button' as const,
                'aria-expanded': toggleable.active,
                'aria-controls': panelId,
                'data-state': toggleable.active ? 'open' : 'closed',
                disabled: opts.disabled || undefined,
                // Attachment : enregistre le handler click sur le nœud DOM
                [ATTACH]: (node: HTMLElement) => {
                    function handleClick() {
                        toggleable.toggle();
                    }
                    function handleKeydown(e: KeyboardEvent) {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            toggleable.toggle();
                        }
                    }
                    node.addEventListener('click', handleClick);
                    node.addEventListener('keydown', handleKeydown as EventListener);
                    return () => {
                        node.removeEventListener('click', handleClick);
                        node.removeEventListener('keydown', handleKeydown as EventListener);
                    };
                }
            };
        },

        panel(): Attrs {
            return {
                id: panelId,
                role: 'region',
                'aria-labelledby': triggerId,
                'data-state': toggleable.active ? 'open' : 'closed',
                hidden: toggleable.active ? undefined : true
            };
        }
    };
}

// ------------------------------------------------------------
// 3.2  createAccordion
//      Pattern : groupe de Disclosures avec politique single/multiple.
// ------------------------------------------------------------

export interface AccordionOptions {
    /** 'single' : un seul item ouvert à la fois. Défaut : 'single'. */
    type?: 'single' | 'multiple';
    defaultValue?: string | string[];
    disabled?: boolean;
    loop?: boolean;
}

export interface AccordionItem {
    readonly value: string;
    readonly open: boolean;
    trigger(): AttachableAttrs;
    panel(): Attrs;
}

export interface Accordion {
    readonly open: boolean; // true si au moins un item est ouvert
    /**
     * Crée et enregistre un item dans l'accordion.
     * Appeler au moment de l'initialisation du composant.
     */
    addItem(opts: { value: string; disabled?: boolean }): AccordionItem;
    root(): Attrs;
}

/**
 * Pattern : Accordion.
 * Compose un Group + N Disclosures.
 *
 * @example
 *   const accordion = createAccordion({ type: 'single' });
 *   const item1 = accordion.addItem({ value: 'item-1' });
 *   const item2 = accordion.addItem({ value: 'item-2' });
 *
 *   <div {...accordion.root()}>
 *     <div>
 *       <button {...item1.trigger()} {@attach item1.trigger()[ATTACH]?.()}>
 *         Titre 1
 *       </button>
 *       <div {...item1.panel()}>Contenu 1</div>
 *     </div>
 *   </div>
 */
export function createAccordion(opts: AccordionOptions = {}): Accordion {
    const group = createGroup<GroupMember & { value: string; toggleable: Toggleable }>({
        type: opts.type ?? 'single',
        loop: opts.loop ?? true,
        orientation: 'vertical'
    });

    const defaultValues = Array.isArray(opts.defaultValue)
        ? opts.defaultValue
        : opts.defaultValue
          ? [opts.defaultValue]
          : [];

    function addItem(itemOpts: { value: string; disabled?: boolean }): AccordionItem {
        const isDefaultOpen = defaultValues.includes(itemOpts.value);
        const toggleable = createToggleable({ defaultActive: isDefaultOpen });

        const triggerId = uid(`accordion-trigger-${itemOpts.value}`);
        const panelId = uid(`accordion-panel-${itemOpts.value}`);

        const member = {
            id: triggerId,
            value: itemOpts.value,
            disabled: itemOpts.disabled || opts.disabled,
            toggleable,
            _node: undefined as HTMLElement | undefined
        };

        // Enregistrement immédiat dans le groupe (registration explicite — Q2:A)
        group.register(member);

        return {
            get value() {
                return itemOpts.value;
            },
            get open() {
                return toggleable.active;
            },

            trigger(): AttachableAttrs {
                return {
                    id: triggerId,
                    type: 'button' as const,
                    'aria-expanded': toggleable.active,
                    'aria-controls': panelId,
                    'aria-disabled': member.disabled || undefined,
                    'data-value': itemOpts.value,
                    'data-state': toggleable.active ? 'open' : 'closed',
                    [ATTACH]: (node: HTMLElement) => {
                        // Stocker le nœud pour la navigation clavier du groupe
                        member._node = node;

                        function handleClick() {
                            if (member.disabled) return;
                            if (group.options.type === 'single' && toggleable.active) {
                                // Optionnel : empêcher la fermeture si déjà ouvert en mode single
                                return;
                            }
                            group.activateMember(member);
                            // En mode 'multiple', le group.activateMember ne désactive pas les autres,
                            // donc on toggle manuellement
                            if (group.options.type === 'multiple') {
                                toggleable.toggle();
                                // Remettre l'état (activateMember a forcé activate)
                                // On gère le toggle nous-mêmes ici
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
                                    group.navigate('next');
                                    break;
                                case 'ArrowUp':
                                    e.preventDefault();
                                    group.navigate('prev');
                                    break;
                                case 'Home':
                                    e.preventDefault();
                                    group.navigate('first');
                                    break;
                                case 'End':
                                    e.preventDefault();
                                    group.navigate('last');
                                    break;
                            }
                        }

                        node.addEventListener('click', handleClick);
                        node.addEventListener('keydown', handleKeydown as EventListener);

                        return () => {
                            member._node = undefined;
                            node.removeEventListener('click', handleClick);
                            node.removeEventListener('keydown', handleKeydown as EventListener);
                        };
                    }
                };
            },

            panel(): Attrs {
                return {
                    id: panelId,
                    role: 'region',
                    'aria-labelledby': triggerId,
                    'data-value': itemOpts.value,
                    'data-state': toggleable.active ? 'open' : 'closed',
                    hidden: toggleable.active ? undefined : true
                };
            }
        };
    }

    return {
        get open() {
            return group.members.some((m) => m.toggleable?.active);
        },
        addItem,
        root(): Attrs {
            return {
                'data-accordion': '',
                'data-type': opts.type ?? 'single'
            };
        }
    };
}

// ------------------------------------------------------------
// 3.3  createToggleGroup
//      Pattern : groupe de boutons toggle (ex : alignement de texte).
// ------------------------------------------------------------

export interface ToggleGroupOptions {
    type?: 'single' | 'multiple';
    defaultValue?: string | string[];
    orientation?: 'horizontal' | 'vertical';
    loop?: boolean;
    disabled?: boolean;
}

export interface ToggleGroupItem {
    readonly value: string;
    readonly active: boolean;
    item(): AttachableAttrs;
}

export interface ToggleGroup {
    addItem(opts: { value: string; disabled?: boolean }): ToggleGroupItem;
    root(): Attrs;
    readonly activeValues: string[];
}

/**
 * Pattern : Toggle Group.
 * Groupe de boutons avec politique de sélection single/multiple.
 *
 * @example
 *   const group = createToggleGroup({ type: 'single' });
 *   const bold  = group.addItem({ value: 'bold' });
 *   const italic = group.addItem({ value: 'italic' });
 *
 *   <div {...group.root()} role="group">
 *     <button {...bold.item()} {@attach bold.item()[ATTACH]?.()}>B</button>
 *     <button {...italic.item()} {@attach italic.item()[ATTACH]?.()}>I</button>
 *   </div>
 */
export function createToggleGroup(opts: ToggleGroupOptions = {}): ToggleGroup {
    const group = createGroup<GroupMember & { value: string; toggleable: Toggleable }>({
        type: opts.type ?? 'single',
        loop: opts.loop ?? true,
        orientation: opts.orientation ?? 'horizontal'
    });

    const defaultValues = Array.isArray(opts.defaultValue)
        ? opts.defaultValue
        : opts.defaultValue
          ? [opts.defaultValue]
          : [];

    const activeValues = $derived(group.members.filter((m) => m.toggleable?.active).map((m) => m.value));

    function addItem(itemOpts: { value: string; disabled?: boolean }): ToggleGroupItem {
        const isDefault = defaultValues.includes(itemOpts.value);
        const toggleable = createToggleable({ defaultActive: isDefault });
        const itemId = uid(`toggle-item-${itemOpts.value}`);

        const member = {
            id: itemId,
            value: itemOpts.value,
            disabled: itemOpts.disabled || opts.disabled,
            toggleable,
            _node: undefined as HTMLElement | undefined
        };

        group.register(member);

        return {
            get value() {
                return itemOpts.value;
            },
            get active() {
                return toggleable.active;
            },

            item(): AttachableAttrs {
                return {
                    id: itemId,
                    type: 'button' as const,
                    role: 'radio',
                    'aria-pressed': group.options.type === 'multiple' ? toggleable.active : undefined,
                    'aria-checked': group.options.type === 'single' ? toggleable.active : undefined,
                    'aria-disabled': member.disabled || undefined,
                    'data-value': itemOpts.value,
                    'data-state': toggleable.active ? 'on' : 'off',
                    tabindex: toggleable.active ? 0 : -1,

                    [ATTACH]: (node: HTMLElement) => {
                        member._node = node;

                        function handleClick() {
                            if (member.disabled) return;
                            if (group.options.type === 'single') {
                                group.activateMember(member);
                            } else {
                                toggleable.toggle();
                            }
                        }

                        const isHorizontal = group.options.orientation === 'horizontal';
                        function handleKeydown(e: KeyboardEvent) {
                            if (member.disabled) return;
                            switch (e.key) {
                                case 'ArrowRight':
                                case 'ArrowDown':
                                    e.preventDefault();
                                    group.navigate(isHorizontal ? 'next' : 'next');
                                    break;
                                case 'ArrowLeft':
                                case 'ArrowUp':
                                    e.preventDefault();
                                    group.navigate('prev');
                                    break;
                                case 'Home':
                                    e.preventDefault();
                                    group.navigate('first');
                                    break;
                                case 'End':
                                    e.preventDefault();
                                    group.navigate('last');
                                    break;
                            }
                        }

                        node.addEventListener('click', handleClick);
                        node.addEventListener('keydown', handleKeydown as EventListener);

                        return () => {
                            member._node = undefined;
                            node.removeEventListener('click', handleClick);
                            node.removeEventListener('keydown', handleKeydown as EventListener);
                        };
                    }
                };
            }
        };
    }

    return {
        addItem,
        get activeValues() {
            return activeValues;
        },
        root(): Attrs {
            return {
                role: group.options.type === 'single' ? 'radiogroup' : 'group',
                'aria-orientation': group.options.orientation,
                'data-toggle-group': '',
                'data-type': group.options.type
            };
        }
    };
}

// ------------------------------------------------------------
// 3.4  createTabs
//      Pattern : onglets — chaque Tab contrôle un TabPanel.
// ------------------------------------------------------------

export interface TabsOptions {
    defaultValue?: string;
    orientation?: 'horizontal' | 'vertical';
    loop?: boolean;
    /** 'automatic' : active au focus. 'manual' : active au Enter/Space. */
    activationMode?: 'automatic' | 'manual';
}

export interface TabItem {
    readonly value: string;
    readonly active: boolean;
    tab(): AttachableAttrs;
    panel(): Attrs;
}

export interface Tabs {
    addTab(opts: { value: string; disabled?: boolean }): TabItem;
    root(): Attrs;
    tabList(): Attrs;
}

/**
 * Pattern : Tabs.
 * Chaque tab contrôle un panel associé.
 * Gère la navigation clavier WAI-ARIA Tabs Pattern.
 *
 * @example
 *   const tabs = createTabs({ defaultValue: 'tab-1' });
 *   const t1   = tabs.addTab({ value: 'tab-1' });
 *   const t2   = tabs.addTab({ value: 'tab-2' });
 *
 *   <div {...tabs.root()}>
 *     <div {...tabs.tabList()}>
 *       <button {...t1.tab()} {@attach t1.tab()[ATTACH]?.()}>Tab 1</button>
 *       <button {...t2.tab()} {@attach t2.tab()[ATTACH]?.()}>Tab 2</button>
 *     </div>
 *     <div {...t1.panel()}>Panel 1</div>
 *     <div {...t2.panel()}>Panel 2</div>
 *   </div>
 */
export function createTabs(opts: TabsOptions = {}): Tabs {
    const group = createGroup<GroupMember & { value: string; toggleable: Toggleable }>({
        type: 'single',
        loop: opts.loop ?? true,
        orientation: opts.orientation ?? 'horizontal'
    });

    const tabListId = uid('tablist');

    function addTab(tabOpts: { value: string; disabled?: boolean }): TabItem {
        const isDefault = (opts.defaultValue ?? '') === tabOpts.value;
        const toggleable = createToggleable({ defaultActive: isDefault });
        const tabId = uid(`tab-${tabOpts.value}`);
        const panelId = uid(`tabpanel-${tabOpts.value}`);

        const member = {
            id: tabId,
            value: tabOpts.value,
            disabled: tabOpts.disabled,
            toggleable,
            _node: undefined as HTMLElement | undefined
        };

        group.register(member);

        return {
            get value() {
                return tabOpts.value;
            },
            get active() {
                return toggleable.active;
            },

            tab(): AttachableAttrs {
                return {
                    id: tabId,
                    role: 'tab',
                    'aria-selected': toggleable.active,
                    'aria-controls': panelId,
                    'aria-disabled': tabOpts.disabled || undefined,
                    tabindex: toggleable.active ? 0 : -1,
                    'data-value': tabOpts.value,
                    'data-state': toggleable.active ? 'active' : 'inactive',

                    [ATTACH]: (node: HTMLElement) => {
                        member._node = node;
                        const isHorizontal = group.options.orientation === 'horizontal';

                        function activate() {
                            if (!tabOpts.disabled) group.activateMember(member);
                        }

                        function handleKeydown(e: KeyboardEvent) {
                            switch (e.key) {
                                case 'ArrowRight':
                                case 'ArrowDown':
                                    e.preventDefault();
                                    group.navigate('next');
                                    if (opts.activationMode !== 'manual') {
                                        const next = group.members.find(
                                            (m) => m._node === document.activeElement
                                        );
                                        if (next) group.activateMember(next);
                                    }
                                    break;
                                case 'ArrowLeft':
                                case 'ArrowUp':
                                    e.preventDefault();
                                    group.navigate('prev');
                                    if (opts.activationMode !== 'manual') {
                                        const prev = group.members.find(
                                            (m) => m._node === document.activeElement
                                        );
                                        if (prev) group.activateMember(prev);
                                    }
                                    break;
                                case 'Home':
                                    e.preventDefault();
                                    group.navigate('first');
                                    break;
                                case 'End':
                                    e.preventDefault();
                                    group.navigate('last');
                                    break;
                                case 'Enter':
                                case ' ':
                                    e.preventDefault();
                                    activate();
                                    break;
                            }
                        }

                        node.addEventListener('click', activate);
                        node.addEventListener('keydown', handleKeydown as EventListener);

                        return () => {
                            member._node = undefined;
                            node.removeEventListener('click', activate);
                            node.removeEventListener('keydown', handleKeydown as EventListener);
                        };
                    }
                };
            },

            panel(): Attrs {
                return {
                    id: panelId,
                    role: 'tabpanel',
                    'aria-labelledby': tabId,
                    tabindex: 0,
                    'data-value': tabOpts.value,
                    'data-state': toggleable.active ? 'active' : 'inactive',
                    hidden: toggleable.active ? undefined : true
                };
            }
        };
    }

    return {
        addTab,
        root(): Attrs {
            return {
                'data-tabs': '',
                'data-orientation': opts.orientation ?? 'horizontal'
            };
        },
        tabList(): Attrs {
            return {
                id: tabListId,
                role: 'tablist',
                'aria-orientation': opts.orientation ?? 'horizontal'
            };
        }
    };
}

// ------------------------------------------------------------
// 3.5  createTooltip
//      Pattern : trigger au hover/focus affiche un contenu flottant.
// ------------------------------------------------------------

export interface TooltipOptions {
    /** Délai en ms avant l'affichage. Défaut : 700. */
    openDelay?: number;
    /** Délai en ms avant la fermeture. Défaut : 300. */
    closeDelay?: number;
    disabled?: boolean;
}

export interface Tooltip {
    readonly open: boolean;
    trigger(): AttachableAttrs;
    content(): Attrs;
}

/**
 * Pattern : Tooltip.
 * S'ouvre au hover/focus avec délai, se ferme au blur/mouseleave.
 *
 * @example
 *   const tooltip = createTooltip({ openDelay: 500 });
 *
 *   <button {...tooltip.trigger()} {@attach tooltip.trigger()[ATTACH]?.()}>
 *     Hover me
 *   </button>
 *   <div {...tooltip.content()}>Je suis un tooltip</div>
 */
export function createTooltip(opts: TooltipOptions = {}): Tooltip {
    const openDelay = opts.openDelay ?? 700;
    const closeDelay = opts.closeDelay ?? 300;

    const toggleable = createToggleable({ defaultActive: false });
    const triggerId = uid('tooltip-trigger');
    const contentId = uid('tooltip-content');

    // Les timers sont partagés pour éviter des race conditions
    // entre mouseenter et mouseleave
    let openTimer: ReturnType<typeof setTimeout> | undefined;
    let closeTimer: ReturnType<typeof setTimeout> | undefined;

    function scheduleOpen() {
        clearTimeout(closeTimer);
        openTimer = setTimeout(() => toggleable.activate(), openDelay);
    }

    function scheduleClose() {
        clearTimeout(openTimer);
        closeTimer = setTimeout(() => toggleable.deactivate(), closeDelay);
    }

    return {
        get open() {
            return toggleable.active;
        },

        trigger(): AttachableAttrs {
            return {
                id: triggerId,
                'aria-describedby': toggleable.active ? contentId : undefined,
                'data-state': toggleable.active ? 'open' : 'closed',

                [ATTACH]: (node: HTMLElement) => {
                    if (opts.disabled) return;

                    node.addEventListener('mouseenter', scheduleOpen);
                    node.addEventListener('mouseleave', scheduleClose);
                    node.addEventListener('focus', scheduleOpen);
                    node.addEventListener('blur', scheduleClose);

                    return () => {
                        clearTimeout(openTimer);
                        clearTimeout(closeTimer);
                        node.removeEventListener('mouseenter', scheduleOpen);
                        node.removeEventListener('mouseleave', scheduleClose);
                        node.removeEventListener('focus', scheduleOpen);
                        node.removeEventListener('blur', scheduleClose);
                    };
                }
            };
        },

        content(): Attrs {
            return {
                id: contentId,
                role: 'tooltip',
                'data-state': toggleable.active ? 'open' : 'closed',
                hidden: toggleable.active ? undefined : true
            };
        }
    };
}

// ============================================================
// 4. EXPORTS PUBLICS
// ============================================================

// export {
//     // Utilitaires
//     uid,
//     // Primitives
//     createToggleable,
//     createGroup,
//     // Patterns
//     createDisclosure,
//     createAccordion,
//     createToggleGroup,
//     createTabs,
//     createTooltip
// };
