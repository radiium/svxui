import { isNil } from '$lib/internals/is.js';
import { kbd } from '$lib/internals/kbd.js';
import type { ActiveDescendantOptions, ActiveDescendantOptionsInternal } from '../types.js';

export function buildActiveDescendantOptions(
    options?: ActiveDescendantOptions
): Readonly<ActiveDescendantOptionsInternal> {
    const target = options?.target ?? '[data-activedescendant-item]';
    const loop = options?.loop ?? false;
    const orientation = options?.orientation ?? 'vertical';
    const activateOnNavigate = options?.activateOnNavigate ?? false;
    const initialIndex = isNil(options?.initialIndex) ? 'first' : options?.initialIndex;

    const keysMapping = {
        vertical: {
            prevKey: kbd.ARROW_UP,
            nextKey: kbd.ARROW_DOWN,
            allowedKeys: [kbd.ARROW_DOWN, kbd.ARROW_UP, kbd.HOME, kbd.END]
        },
        horizontal: {
            prevKey: kbd.ARROW_LEFT,
            nextKey: kbd.ARROW_RIGHT,
            allowedKeys: [kbd.ARROW_LEFT, kbd.ARROW_RIGHT, kbd.HOME, kbd.END]
        }
    };

    const { prevKey, nextKey, allowedKeys } = keysMapping[orientation];

    return {
        target,
        loop,
        orientation,
        initialIndex,
        activateOnNavigate,
        prevKey,
        nextKey,
        allowedKeys
    } as const;
}
