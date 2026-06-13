import { Kbd, type Color, type KbdSize } from '$lib/index.js';
import { createRawSnippet } from 'svelte';
import { describe, expect, test } from 'vitest';
import { renderWithWrapper } from '../../../../tests/render-with-wrapper.svelte.js';

describe('Kbd component', () => {
    const label = 'Ctrl+K';
    const children = createRawSnippet(() => ({
        render: () => label
    }));

    /* ------------------------------------------------- */
    /* Basic rendering                                   */
    /* ------------------------------------------------- */

    describe('Basic Rendering', () => {
        test('renders with default props', async () => {
            const screen = renderWithWrapper(Kbd, { children });
            const kbd = screen.getByText(label);

            await expect.element(kbd).toBeVisible();
            await expect.element(kbd).toHaveClass('kbd');
            await expect.element(kbd).toHaveClass('kbd-size-3');
            await expect.element(kbd).not.toHaveAttribute('data-color');
        });

        test('renders as a kbd element', async () => {
            const screen = renderWithWrapper(Kbd, { children });
            const kbd = screen.getByText(label);

            expect(kbd.element().tagName).toBe('KBD');
        });

        test('renders without children', async () => {
            const { container } = renderWithWrapper(Kbd, {});

            expect(container.querySelector('kbd')).not.toBeNull();
        });

        test('forwards extra html attributes', async () => {
            const screen = renderWithWrapper(Kbd, {
                children,
                id: 'my-kbd',
                'data-testid': 'kbd'
            });
            const kbd = screen.getByText(label);

            await expect.element(kbd).toHaveAttribute('id', 'my-kbd');
            await expect.element(kbd).toHaveAttribute('data-testid', 'kbd');
        });
    });

    /* ------------------------------------------------- */
    /* Sizes                                             */
    /* ------------------------------------------------- */

    describe('Sizes', () => {
        test.each(['1', '2', '3', '4', '5', '6', '7', '8', '9'] as KbdSize[])(
            'applies size %s',
            async (size) => {
                const screen = renderWithWrapper(Kbd, { children, size });
                const kbd = screen.getByText(label);

                await expect.element(kbd).toHaveClass(`kbd-size-${size}`);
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
                const screen = renderWithWrapper(Kbd, { children, color });
                const kbd = screen.getByText(label);

                await expect.element(kbd).toHaveAttribute('data-color', color);
            }
        );

        test('does not set data-color when color is undefined', async () => {
            const screen = renderWithWrapper(Kbd, { children });
            const kbd = screen.getByText(label);

            await expect.element(kbd).not.toHaveAttribute('data-color');
        });
    });

    /* ------------------------------------------------- */
    /* Custom class merging                              */
    /* ------------------------------------------------- */

    describe('Custom class', () => {
        test('merges custom class with base classes', async () => {
            const screen = renderWithWrapper(Kbd, { children, class: 'custom-class' });
            const kbd = screen.getByText(label);

            await expect.element(kbd).toHaveClass('kbd');
            await expect.element(kbd).toHaveClass('custom-class');
        });
    });

    /* ------------------------------------------------- */
    /* Ref binding                                       */
    /* ------------------------------------------------- */

    describe('Ref binding', () => {
        test('binds ref correctly', async () => {
            let current: HTMLElement | undefined;

            renderWithWrapper(Kbd, {
                children,
                get ref() {
                    return current;
                },
                set ref(value) {
                    current = value;
                }
            });

            await Promise.resolve();

            expect(current).toBeInstanceOf(HTMLElement);
            expect(current?.textContent).toBe(label);
        });
    });
});
