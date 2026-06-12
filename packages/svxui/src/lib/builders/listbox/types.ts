import type { Orientation } from '$lib/shared.types';
import type { SelectionStateValue } from '$lib/utilities/selection-state/types.js';

export type ListboxOptions<Multiple extends boolean> = {
    /**
     * Controlled selection value.
     */
    value?: SelectionStateValue<string | number, Multiple>;
    /**
     * Called when the selection changes.
     */
    onValueChange?: (value: SelectionStateValue<string | number, Multiple>) => void;
    /**
     * Initial selection for uncontrolled usage.
     */
    defaultValue?: SelectionStateValue<string | number, Multiple>;
    /**
     * Allows multiple items to be selected simultaneously.
     * @default false
     */
    multiple?: Multiple;
    /**
     * Disables all listbox items.
     * @default false
     */
    disabled?: boolean;
    /**
     * The orientation for keyboard navigation.
     * @default 'vertical'
     */
    orientation?: Orientation;
    /**
     * Selects the focused item on keyboard navigation.
     * @default false
     */
    activateOnFocus?: boolean;
    /**
     * Cycles keyboard navigation back to start/end.
     * @default true
     */
    loop?: boolean;
};

export type ListboxReturn<Multiple extends boolean> = {
    /**
     * Current selection value.
     */
    value: SelectionStateValue<string | number, Multiple>;
    /**
     * Whether all items are disabled.
     */
    readonly disabled: boolean;
    /**
     * Whether multiple items can be selected simultaneously.
     */
    readonly multiple: Multiple;
    /**
     * The listbox orientation.
     */
    readonly orientation: Orientation;
    /**
     * Whether keyboard navigation loops.
     */
    readonly loop: boolean;
    /**
     * Whether the focused item is selected on keyboard navigation.
     */
    readonly activateOnFocus: boolean;
    /**
     * Returns whether a given item is currently selected.
     */
    isSelected: (value: string | number) => boolean;
    /**
     * Select an item. No-op when disabled.
     */
    select: (value: string | number) => void;
    /**
     * Deselect an item. No-op when disabled.
     */
    deselect: (value: string | number) => void;
    /**
     * Toggle an item's selected state. No-op when disabled.
     */
    toggle: (value: string | number) => void;
    /**
     * Spread onto the listbox root element.
     */
    readonly root: Record<string, unknown>;
    /**
     * Returns attrs for a specific listbox item.
     */
    item: (value: string | number, opts?: { disabled?: boolean }) => Record<string, unknown>;
};
