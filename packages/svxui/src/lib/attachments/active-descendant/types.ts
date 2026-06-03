import type { Orientation } from '$lib/shared.types';

export type ActiveDescendantOptions = {
    /**
     * Item selector
     * @default '[data-activedescendant-item]'
     */
    target?: string;
    /**
     * Loop navigation
     * @default false
     */
    loop?: boolean;
    /**
     * Orientation ("vertical" | "horizontal")
     * @default 'vertical'
     */
    orientation?: Orientation;
    /**
     * Initial active item
     * @default 'first'
     */
    initialIndex?: number | 'first' | 'last';
    /**
     * Activate item when navigating
     * @default false
     */
    activateOnNavigate?: boolean;
};

export type ActiveDescendantConfigInternal = {
    target: string;
    loop: boolean;
    orientation: Orientation;
    initialIndex: number | 'first' | 'last';
    activateOnNavigate: boolean;
    prevKey: string;
    nextKey: string;
    allowedKeys: string[];
};
