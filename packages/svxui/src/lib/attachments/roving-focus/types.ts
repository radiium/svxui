import type { Orientation } from '$lib/shared.types.js';

export type RovingFocusOptions = {
    /**
     * CSS selector for navigable items within the group.
     * @default '[data-roving-item]'
     */
    target?: string;
    /**
     * Cycles focus back to the start or end when boundaries are reached.
     * @default false
     */
    loop?: boolean;
    /**
     * Navigation orientation.
     * @default 'vertical'
     */
    orientation?: Orientation;
    /**
     * Initial focused item index.
     * @default 'first'
     */
    initialIndex?: number | 'first' | 'last';
    /**
     * Triggers a click on the item when it receives focus.
     * @default false
     */
    activateOnFocus?: boolean;
};

export type RovingFocusConfigInternal = {
    target: string;
    loop: boolean;
    orientation: Orientation;
    initialIndex: number | 'first' | 'last';
    activateOnFocus: boolean;
    prevKey: string;
    nextKey: string;
    allowedKeys: string[];
};
