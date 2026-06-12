import type { NavigationOrientation } from '$lib/shared.types';

/**
 * Get the list of keyboard keys used for navigation based on orientation.
 * @param orientation - `'horizontal'` (←→), `'vertical'` (↑↓), or `'both'`
 * @param withConfirm - Include `Enter` and `Space` as confirmation keys
 * @returns list of keyboard keys
 */
export function getNavigationKeys(orientation: NavigationOrientation = 'vertical'): string[] {
    const keys: string[] = ['Home', 'End'];

    const includeVertical = orientation === 'vertical' || orientation === 'both';
    const includeHorizontal = orientation === 'horizontal' || orientation === 'both';

    if (includeVertical) keys.push('ArrowDown', 'ArrowUp');
    if (includeHorizontal) keys.push('ArrowLeft', 'ArrowRight');

    return keys;
}

/**
 * Get the next index in a list based on the pressed key.
 * Handles `Home` (first), `End` (last), and arrow key navigation with optional looping.
 * Returns `current` unchanged for unhandled keys.
 * @param current - Index of the currently active item
 * @param key - The `KeyboardEvent.key` value
 * @param total - Total number of navigable items
 * @param loop - Whether navigation wraps around at the edges
 * @returns the next index
 */
export function getNextIndex(current: number, key: string, total: number, loop = true): number {
    if (key === 'Home') return 0;
    if (key === 'End') return total - 1;

    const isNext = key === 'ArrowDown' || key === 'ArrowRight';
    const isPrev = key === 'ArrowUp' || key === 'ArrowLeft';

    if (isNext) return loop ? (current + 1) % total : Math.min(current + 1, total - 1);
    if (isPrev) return loop ? (current - 1 + total) % total : Math.max(current - 1, 0);

    return current;
}
