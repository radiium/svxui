import type { SelectionStateValue } from '$lib/utilities/selection-state/types.js';
import type { Orientation } from '../shared/types.js';

export type ToggleGroupOptions<Multiple extends boolean> = {
    /**
     * Controlled selection value.
     */
    value?: SelectionStateValue<string, Multiple>;
    /**
     * Called when the selection changes.
     */
    onValueChange?: (value: SelectionStateValue<string, Multiple> | null | undefined) => void;
    /**
     * Initial selection for uncontrolled usage.
     */
    defaultValue?: SelectionStateValue<string, Multiple>;
    /**
     * Allows multiple items to be selected simultaneously.
     * @default false
     */
    multiple?: Multiple;
    /**
     * Disables all toggle items.
     * @default false
     */
    disabled?: boolean;
    /**
     * The orientation for keyboard navigation.
     * @default 'horizontal'
     */
    orientation?: Orientation;
    /**
     * Cycles keyboard navigation back to start/end.
     * @default true
     */
    loop?: boolean;
    /**
     * Enables roving focus keyboard navigation.
     * @default true
     */
    rovingFocus?: boolean;
};

export type ToggleGroupReturn<Multiple extends boolean> = {
    /**
     * Current selection value.
     */
    value: SelectionStateValue<string, boolean>;
    /**
     * Whether all items are disabled.
     */
    readonly disabled: boolean;
    /**
     * Whether multiple items can be expanded simultaneously.
     */
    readonly multiple: Multiple;
    /**
     * The group orientation.
     */
    readonly orientation: Orientation;
    /**
     * Whether keyboard navigation loops.
     */
    readonly loop: boolean;
    /**
     * Whether roving focus is enabled.
     */
    readonly rovingFocus: boolean;
    /**
     * Returns whether a given item is pressed.
     */
    isPressed: (value: string) => boolean;
    /**
     * Press an item. No-op when disabled.
     */
    press: (value: string) => void;
    /**
     * Unpress an item. No-op when disabled.
     */
    unpress: (value: string) => void;
    /**
     * Toggle an item's pressed state. No-op when disabled.
     */
    toggle: (value: string) => void;
    /**
     * Spread onto the group root element.
     */
    readonly root: Record<string, unknown>;
    /**
     * Returns attrs for a specific toggle item.
     */
    item: (value: string, opts?: { disabled?: boolean }) => Record<string, unknown>;
};
