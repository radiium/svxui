import { Avatar, type AvatarSize, type Color, type Radius } from '$lib/index.js';
import { describe, expect, test } from 'vitest';
import { renderWithWrapper } from '../../../../tests/render-with-wrapper.svelte.js';

describe('Avatar component', () => {

    /* ------------------------------------------------- */
    /* Basic rendering                                   */
    /* ------------------------------------------------- */

    describe('Basic Rendering', () => {
        test('renders with default props', async () => {
            const { container } = renderWithWrapper(Avatar, {});
            const el = container.querySelector('.avatar');

            expect(el).not.toBeNull();
            expect(el?.classList.contains('avatar-size-3')).toBe(true);
            expect(el?.getAttribute('data-state')).toBe('idle');
            expect(el?.hasAttribute('data-color')).toBe(false);
            expect(el?.hasAttribute('data-radius')).toBe(false);
        });

        test('img has loading="lazy" by default', async () => {
            const { container } = renderWithWrapper(Avatar, { src: 'avatar.jpg' });
            const img = container.querySelector('.avatar-img');

            expect(img?.getAttribute('loading')).toBe('lazy');
        });

        test('img respects imageLoading="eager"', async () => {
            const { container } = renderWithWrapper(Avatar, { src: 'avatar.jpg', imageLoading: 'eager' });
            const img = container.querySelector('.avatar-img');

            expect(img?.getAttribute('loading')).toBe('eager');
        });

        test('renders as a div element', async () => {
            const { container } = renderWithWrapper(Avatar, {});

            expect(container.querySelector('div.avatar')?.tagName).toBe('DIV');
        });

        test('renders an img element by default', async () => {
            const { container } = renderWithWrapper(Avatar, { src: 'avatar.jpg', alt: 'User' });
            const img = container.querySelector('.avatar-img');

            expect(img).not.toBeNull();
            expect(img?.getAttribute('src')).toBe('avatar.jpg');
            expect(img?.getAttribute('alt')).toBe('User');
        });

        test('forwards extra html attributes', async () => {
            const { container } = renderWithWrapper(Avatar, {
                id: 'my-avatar',
                'data-testid': 'avatar'
            });
            const el = container.querySelector('.avatar');

            expect(el?.getAttribute('id')).toBe('my-avatar');
            expect(el?.getAttribute('data-testid')).toBe('avatar');
        });
    });

    /* ------------------------------------------------- */
    /* Fallback                                          */
    /* ------------------------------------------------- */

    describe('Fallback', () => {
        test('shows fallback during idle state when fallback is provided', async () => {
            const { container } = renderWithWrapper(Avatar, { fallback: 'AB' });

            expect(container.querySelector('.avatar-fallback')).not.toBeNull();
        });

        test('does not show fallback when no fallback prop is provided', async () => {
            const { container } = renderWithWrapper(Avatar, { src: 'avatar.jpg' });

            expect(container.querySelector('.avatar-fallback')).toBeNull();
        });

        test('img is always rendered in the DOM', async () => {
            const { container } = renderWithWrapper(Avatar, { src: 'avatar.jpg', fallback: 'AB' });

            expect(container.querySelector('.avatar-img')).not.toBeNull();
        });

        test('applies one-letter class for single character fallback', async () => {
            const { container } = renderWithWrapper(Avatar, { fallback: 'A' });
            const fallbackEl = container.querySelector('.avatar-fallback');

            expect(fallbackEl?.classList.contains('one-letter')).toBe(true);
            expect(fallbackEl?.classList.contains('two-letters')).toBe(false);
        });

        test('applies two-letters class for two character fallback', async () => {
            const { container } = renderWithWrapper(Avatar, { fallback: 'AB' });
            const fallbackEl = container.querySelector('.avatar-fallback');

            expect(fallbackEl?.classList.contains('two-letters')).toBe(true);
            expect(fallbackEl?.classList.contains('one-letter')).toBe(false);
        });
    });

    /* ------------------------------------------------- */
    /* Sizes                                             */
    /* ------------------------------------------------- */

    describe('Sizes', () => {
        test.each(['1', '2', '3', '4', '5', '6', '7', '8', '9'] as AvatarSize[])(
            'applies size %s',
            async (size) => {
                const { container } = renderWithWrapper(Avatar, { size });
                const el = container.querySelector('.avatar');

                expect(el?.classList.contains(`avatar-size-${size}`)).toBe(true);
            }
        );
    });

    /* ------------------------------------------------- */
    /* Colors                                            */
    /* ------------------------------------------------- */

    describe('Colors', () => {
        test.each(['neutral', 'blue', 'green', 'yellow', 'orange', 'red'] as Color[])(
            'applies color %s',
            async (color) => {
                const { container } = renderWithWrapper(Avatar, { color });
                const el = container.querySelector('.avatar');

                expect(el?.getAttribute('data-color')).toBe(color);
            }
        );

        test('does not set data-color when color is undefined', async () => {
            const { container } = renderWithWrapper(Avatar, {});
            const el = container.querySelector('.avatar');

            expect(el?.hasAttribute('data-color')).toBe(false);
        });
    });

    /* ------------------------------------------------- */
    /* Radius                                            */
    /* ------------------------------------------------- */

    describe('Radius', () => {
        test.each(['none', 'small', 'medium', 'large', 'full'] as Radius[])(
            'applies radius %s',
            async (radius) => {
                const { container } = renderWithWrapper(Avatar, { radius });
                const el = container.querySelector('.avatar');

                expect(el?.getAttribute('data-radius')).toBe(radius);
            }
        );

        test('does not set data-radius when radius is undefined', async () => {
            const { container } = renderWithWrapper(Avatar, {});
            const el = container.querySelector('.avatar');

            expect(el?.hasAttribute('data-radius')).toBe(false);
        });
    });

    /* ------------------------------------------------- */
    /* Data state                                        */
    /* ------------------------------------------------- */

    describe('Data state', () => {
        test('starts in idle when no src is provided', async () => {
            const { container } = renderWithWrapper(Avatar, {});
            const el = container.querySelector('.avatar');

            expect(el?.getAttribute('data-state')).toBe('idle');
        });

        test('starts in loading when src is provided', async () => {
            const { container } = renderWithWrapper(Avatar, { src: 'avatar.jpg' });
            const el = container.querySelector('.avatar');

            expect(el?.getAttribute('data-state')).toBe('loading');
        });
    });

    /* ------------------------------------------------- */
    /* Custom class merging                              */
    /* ------------------------------------------------- */

    describe('Custom class', () => {
        test('merges custom class with base classes', async () => {
            const { container } = renderWithWrapper(Avatar, { class: 'custom-class' });
            const el = container.querySelector('.avatar');

            expect(el?.classList.contains('avatar')).toBe(true);
            expect(el?.classList.contains('custom-class')).toBe(true);
        });
    });

    /* ------------------------------------------------- */
    /* Ref binding                                       */
    /* ------------------------------------------------- */

    describe('Ref binding', () => {
        test('binds root ref correctly', async () => {
            let current: HTMLDivElement | undefined;

            renderWithWrapper(Avatar, {
                get ref() { return current; },
                set ref(value) { current = value; }
            });

            await Promise.resolve();

            expect(current).toBeInstanceOf(HTMLDivElement);
            expect(current?.classList.contains('avatar')).toBe(true);
        });

        test('binds imgRef correctly', async () => {
            let current: HTMLImageElement | undefined;

            renderWithWrapper(Avatar, {
                src: 'avatar.jpg',
                get imgRef() { return current; },
                set imgRef(value) { current = value; }
            });

            await Promise.resolve();

            expect(current).toBeInstanceOf(HTMLImageElement);
        });
    });
});
