import type { SelectionStateValue } from '$lib/utilities/selection-state/types.js';
import type { Orientation } from '../shared/types.js';

export type AccordionOptions<Multiple extends boolean> = {
    /**
     * Controlled selection value.
     */
    value?: SelectionStateValue<string, Multiple>;
    /**
     * Called when the selection changes.
     */
    onValueChange?: (value: SelectionStateValue<string, Multiple>) => void;
    /**
     * Initial selection for uncontrolled usage.
     */
    defaultValue?: SelectionStateValue<string, Multiple>;
    /**
     * Allows multiple items to be expanded simultaneously.
     * @default false
     */
    multiple?: Multiple;
    /**
     * Disables all accordion items.
     * @default false
     */
    disabled?: boolean;
    /**
     * The orientation for keyboard navigation.
     * @default 'vertical'
     */
    orientation?: Orientation;
    /**
     * Cycles keyboard navigation back to start/end.
     * @default true
     */
    loop?: boolean;
    /**
     * Allows the active item to be collapsed when clicked again.
     * @default false
     */
    collapsible?: boolean;
};

export type AccordionItemReturn = {
    /**
     * Whether this item is currently expanded.
     */
    readonly expanded: boolean;
    /**
     * Whether this item is disabled (own or inherited from root).
     */
    readonly disabled: boolean;
    /**
     * Spread onto the item wrapper element.
     */
    readonly item: Record<string, unknown>;
    /**
     * Spread onto the trigger button element.
     */
    readonly trigger: Record<string, unknown>;
    /**
     * Spread onto the content panel element.
     */
    readonly content: Record<string, unknown>;
};

export type AccordionReturn<Multiple extends boolean> = {
    /**
     * Current selection value.
     */
    value: SelectionStateValue<string, Multiple>;
    /**
     * Whether multiple items can be expanded simultaneously.
     */
    readonly multiple: Multiple;
    /**
     * Whether all items are disabled.
     */
    readonly disabled: boolean;
    /**
     * The accordion orientation.
     */
    readonly orientation: Orientation;
    /**
     * Whether keyboard navigation loops.
     */
    readonly loop: boolean;
    /**
     * Whether the active item can be collapsed.
     */
    readonly collapsible: boolean;
    /**
     * Returns whether a given item is currently expanded.
     */
    isExpanded: (value: string) => boolean;
    /**
     * Toggle an item's expanded state. No-op when disabled or collapsible is false.
     */
    toggle: (value: string) => void;
    /**
     * Expand an item. No-op when disabled.
     */
    expand: (value: string) => void;
    /**
     * Collapse an item. No-op when disabled or collapsible is false.
     */
    collapse: (value: string) => void;
    /**
     * Spread onto the accordion root element.
     */
    readonly root: Record<string, unknown>;
    /**
     * Returns attrs and state for a specific accordion item.
     */
    item: (value: string, opts?: { disabled?: boolean }) => AccordionItemReturn;
};
