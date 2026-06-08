import type {
    ComputePositionReturn,
    FloatingElement,
    Middleware,
    Placement,
    Platform,
    ReferenceElement,
    Strategy
} from '@floating-ui/dom';

/**
 * The main side of the placement (without alignment qualifier).
 */
export type FloatingSide = 'top' | 'right' | 'bottom' | 'left';

/**
 * The alignment along the side axis.
 */
export type FloatingAlignment = 'start' | 'center' | 'end';

/**
 * Computed floating-ui position state extended with parsed side and alignment fields.
 */
export type FloatingState = ComputePositionReturn & {
    side: FloatingSide;
    alignment: FloatingAlignment;
};

export type FloatingOptions = {
    /**
     * Use css transform instead top/left positioning
     */
    transform?: boolean;
    /**
     * floating-ui strategy
     */
    strategy?: Strategy;
    /**
     * floating-ui placement
     */
    placement?: Placement;
    /**
     * Array of floating-ui middlewares (offset, arrow, etc..)
     */
    middleware?: Array<Middleware | undefined | null | false>;
    /**
     * Platform
     */
    platform?: Platform | undefined;
    /**
     * Automatically updates the position of the floating element when necessary.
     */
    autoUpdate?: boolean;
};

export type FloatingReturn = {
    /**
     * Latest computed floating-ui state
     */
    readonly state: FloatingState | undefined;
    /**
     * Reactive CSS style object derived from state
     */
    readonly styleObject: Record<string, string | undefined>;
    /**
     * Serialized CSS style string
     */
    readonly style: string | undefined;
    /**
     * Recompute the floating element position
     */
    update: () => Promise<void>;
    /**
     * Reference element used as anchor
     */
    reference: HTMLElement | ReferenceElement | undefined;
    /**
     * Svelte action that binds an element as the reference anchor.
     * Returns a cleanup function that removes the binding.
     */
    attachReference: (node: HTMLElement) => () => void;
    /**
     * Floating element to be positioned
     */
    floating: FloatingElement | undefined;
    /**
     * Svelte action that binds an element as the floating target.
     * Returns a cleanup function that removes the binding.
     */
    attachFloating: (node: HTMLElement) => () => void;
};
