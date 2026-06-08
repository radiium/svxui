import type { Orientation } from '$lib/shared.types';

export type ActiveDescendantOptions = {
    /**
     * CSS selector for navigable items within the group.
     * @default '[data-activedescendant-item]'
     */
    target?: string;
    /**
     * Cycles navigation back to the start or end when boundaries are reached.
     * @default false
     */
    loop?: boolean;
    /**
     * Navigation orientation.
     * @default 'vertical'
     */
    orientation?: Orientation;
    /**
     * Initial active item index.
     * @default 'first'
     */
    initialIndex?: number | 'first' | 'last';
    /**
     * Triggers a click on the item when navigating to it via keyboard.
     * @default false
     */
    activateOnNavigate?: boolean;
};

export type ActiveDescendantOptionsInternal = {
    target: string;
    loop: boolean;
    orientation: Orientation;
    initialIndex: number | 'first' | 'last';
    activateOnNavigate: boolean;
    prevKey: string;
    nextKey: string;
    allowedKeys: string[];
};
