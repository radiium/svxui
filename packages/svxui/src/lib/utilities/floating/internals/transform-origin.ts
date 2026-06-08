import type { Placement } from '@floating-ui/dom';

/**
 * CSS `transform-origin` value for each floating-ui placement, used to anchor scale/fade animations.
 */
export const TRANSFORM_ORIGIN: Record<Placement, string> = {
    top: 'bottom center',
    'top-start': 'bottom left',
    'top-end': 'bottom right',
    bottom: 'top center',
    'bottom-start': 'top left',
    'bottom-end': 'top right',
    left: 'center center',
    'left-start': 'top left',
    'left-end': 'bottom left',
    right: 'center center',
    'right-start': 'top right',
    'right-end': 'bottom right'
};
