import type { Color, FloatingPlacement, Radius } from '$lib/shared.types.js';
import type { FloatingState } from '$lib/utilities/use-floating/types.js';
import type { Snippet } from 'svelte';
import type { HTMLAttributes, SVGAttributes } from 'svelte/elements';

/** Visual size of the floating panel. */
export type FloatingSize = '0' | '1' | '2' | '3' | '4' | '5';
/** Visual style variant of the floating panel. */
export type FloatingVariant = 'solid' | 'soft' | 'surface' | 'clear';

/**
 * Extends all the standard HTML attributes of the `<div>` element.
 */
export type FloatingProps = Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'children'> & {
    /**
     * Reference to the rendered DOM element.
     */
    ref?: HTMLDivElement;
    /**
     * Manage/listen open state
     */
    open?: boolean;
    /**
     * Callback when floating is closed
     */
    onClose?: () => void;
    /**
     * Floating size
     */
    size?: FloatingSize;
    /**
     * Floating color
     */
    color?: Color;
    /**
     * Floating variant
     */
    variant?: FloatingVariant;
    /**
     * Floating outline
     */
    outline?: boolean;
    /**
     * Floating radius
     */
    radius?: Radius;
    /**
     * Update position on scroll
     */
    autoUpdate?: boolean;
    /**
     * Preferred placement
     */
    placement?: FloatingPlacement;
    /**
     * Floating offset from target
     */
    offset?: number;
    /**
     * Show arrow
     */
    arrow?: boolean;
    /**
     * Arrow width (only if arrow is true)
     */
    arrowWidth?: number;
    /**
     * Arrow height (only if arrow is true)
     */
    arrowHeight?: number;
    /**
     * FloatingArrow tip radius
     */
    arrowTipRadius?: number;
    /**
     * Use flip floating middleware
     */
    flip?: boolean;
    /**
     * Use shift floating middleware
     */
    shift?: boolean;
    /**
     * Use hide floating middleware
     */
    hide?: boolean;
    /**
     * Show backdrop
     */
    backdrop?: boolean;
    /**
     * Enable portal rendering
     */
    portal?: boolean;
    /**
     * Portal target identifier. Only if portal is true
     */
    portalTarget?: string;
    /**
     * Focus element on open floating
     */
    focusOnOpen?: string | HTMLElement;
    /**
     * Focus element on close floating
     */
    focusOnClose?: string | HTMLElement;
    /**
     * Trap focus inside floating content
     */
    focusTrap?: boolean;
    /**
     * Close floating on backdrop click. Only if backdrop is true
     */
    closeOnBackdropClick?: boolean;
    /**
     * Close floating on outside click
     */
    closeOnOutsideClick?: boolean;
    /**
     * Close floating on escape key
     */
    closeOnEscape?: boolean;
    /**
     * Close floating on resize
     */
    closeOnResize?: boolean;
    /**
     * Close floating on scroll
     */
    closeOnScroll?: boolean;
    /**
     * Transition delay of open/close animation
     */
    transitionDelay?: number;
    /**
     * Transition duration of open/close animation
     */
    transitionDuration?: number;
    /**
     * Floating trigger content to render
     */
    trigger?: Snippet<[void]>;
    /**
     * Floating content to render
     */
    content?: Snippet<[void]>;
};

/**
 * Extends all the standard HTML attributes of the `<svg>` element.
 */
export type FloatingArrowProps = Omit<SVGAttributes<SVGSVGElement>, 'color' | 'width' | 'height'> & {
    /**
     * Reference to the rendered DOM element.
     */
    ref?: SVGSVGElement;
    /**
     * FloatingArrow color
     */
    color?: Color;
    /**
     * FloatingArrow variant
     */
    variant?: FloatingVariant;
    /**
     * FloatingArrow outline
     */
    outline?: boolean;
    /**
     * Floating positioning state
     */
    floatingState?: FloatingState;
    /**
     * Z-index of arrow
     */
    zIndex?: number;
    /**
     * FloatingArrow width
     */
    width?: number;
    /**
     * FloatingArrow height
     */
    height?: number;
    /**
     * FloatingArrow tip radius
     */
    tipRadius?: number;
};
