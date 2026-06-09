import { styleObjectToString } from '$lib/internals/style-object-to-string.js';
import { autoUpdate, computePosition, type FloatingElement, type ReferenceElement } from '@floating-ui/dom';
import { parsePlacement } from './internals/parse-placement.js';
import { roundByDPR } from './internals/round-by-dpr.js';
import { TRANSFORM_ORIGIN } from './internals/transform-origin.js';
import type { FloatingOptions, FloatingReturn, FloatingState } from './types.js';

/**
 * Low-level utility for managing floating-ui position computation, CSS style generation, and auto-update lifecycle.
 */
export function useFloating(opts: FloatingOptions = {}): FloatingReturn {
    let reference: HTMLElement | ReferenceElement | undefined = $state(undefined);
    let floating: FloatingElement | undefined = $state(undefined);
    let floatingState: FloatingState | undefined = $state(undefined);

    const options = $derived({
        strategy: opts.strategy ?? 'absolute',
        placement: opts.placement ?? 'bottom',
        middleware: opts.middleware ?? [],
        ...(opts.platform && { platform: opts.platform })
    });

    const shouldAutoUpdate = $derived(opts.autoUpdate ?? true);

    const styleObject = $derived.by((): Record<string, string | undefined> => {
        if (!floatingState) return {};

        const x = roundByDPR(floatingState.x);
        const y = roundByDPR(floatingState.y);

        return {
            position: options.strategy,
            'transform-origin': TRANSFORM_ORIGIN[floatingState.placement],
            'pointer-events': 'auto',
            ...(opts.transform
                ? { top: '0', left: '0', transform: `translate(${x}px,${y}px)`, 'will-change': 'transform' }
                : { top: `${y}px`, left: `${x}px` })
        };
    });

    const style = $derived(styleObjectToString(styleObject));

    async function update(): Promise<void> {
        if (!reference || !floating) return;
        const response = await computePosition(reference, floating, options);
        const [side, alignment] = parsePlacement(response.placement);
        floatingState = { ...response, side, alignment };
    }

    function attachReference(node: HTMLElement) {
        reference = node;
        return () => (reference = undefined);
    }

    function attachFloating(node: HTMLElement) {
        floating = node;
        return () => (floating = undefined);
    }

    $effect.pre(() => {
        if (!reference || !floating) return;
        if (shouldAutoUpdate) return autoUpdate(reference, floating, update);
        update();
    });

    return {
        get state() {
            return floatingState;
        },
        get styleObject() {
            return styleObject;
        },
        get style() {
            return style;
        },
        update,
        get reference() {
            return reference;
        },
        set reference(next) {
            reference = next;
        },
        attachReference,
        get floating() {
            return floating;
        },
        set floating(next) {
            floating = next;
        },
        attachFloating
    };
}
