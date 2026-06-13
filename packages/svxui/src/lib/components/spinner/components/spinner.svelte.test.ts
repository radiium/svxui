import { Spinner, type Color, type SpinnerSize } from '$lib/index.js';
import { createRawSnippet } from 'svelte';
import { describe, expect, test } from 'vitest';
import { renderWithWrapper } from '../../../../tests/render-with-wrapper.svelte.js';

describe('Spinner component', () => {
    /* ------------------------------------------------- */
    /* Basic rendering                                   */
    /* ------------------------------------------------- */

    describe('Basic Rendering', () => {
        test('renders with default props', async () => {
            const { container } = renderWithWrapper(Spinner, {});
            const el = container.querySelector('.spinner');

            expect(el).not.toBeNull();
            expect(el?.classList.contains('spinner-size-3')).toBe(true);
            expect(el?.getAttribute('role')).toBe('img');
            expect(el?.hasAttribute('data-color')).toBe(false);
        });

        test('renders as a span element', async () => {
            const { container } = renderWithWrapper(Spinner, {});

            expect(container.querySelector('span.spinner')?.tagName).toBe('SPAN');
        });

        test('renders 8 leaf spans', async () => {
            const { container } = renderWithWrapper(Spinner, {});
            const leaves = container.querySelectorAll('.spinner-leaf');

            expect(leaves.length).toBe(8);
        });

        test('forwards extra html attributes', async () => {
            const { container } = renderWithWrapper(Spinner, {
                id: 'my-spinner',
                'data-testid': 'spinner'
            });
            const el = container.querySelector('.spinner');

            expect(el?.getAttribute('id')).toBe('my-spinner');
            expect(el?.getAttribute('data-testid')).toBe('spinner');
        });
    });

    /* ------------------------------------------------- */
    /* Loading state                                     */
    /* ------------------------------------------------- */

    describe('Loading state', () => {
        test('renders spinner when loading is true', async () => {
            const { container } = renderWithWrapper(Spinner, { loading: true });

            expect(container.querySelector('.spinner')).not.toBeNull();
        });

        test('renders children when loading is false', async () => {
            const label = 'Submit';
            const children = createRawSnippet(() => ({ render: () => `<span>${label}</span>` }));
            const { container } = renderWithWrapper(Spinner, { loading: false, children });

            expect(container.querySelector('.spinner')).toBeNull();
            expect(container.textContent).toContain(label);
        });

        test('renders spinner by default (loading defaults to true)', async () => {
            const { container } = renderWithWrapper(Spinner, {});

            expect(container.querySelector('.spinner')).not.toBeNull();
        });
    });

    /* ------------------------------------------------- */
    /* Accessibility                                     */
    /* ------------------------------------------------- */

    describe('Accessibility', () => {
        test('has role="img"', async () => {
            const { container } = renderWithWrapper(Spinner, {});
            const el = container.querySelector('.spinner');

            expect(el?.getAttribute('role')).toBe('img');
        });

        test('forwards aria-label via rest props', async () => {
            const { container } = renderWithWrapper(Spinner, { 'aria-label': 'Saving...' });
            const el = container.querySelector('.spinner');

            expect(el?.getAttribute('aria-label')).toBe('Saving...');
        });
    });

    /* ------------------------------------------------- */
    /* Sizes                                             */
    /* ------------------------------------------------- */

    describe('Sizes', () => {
        test.each(['1', '2', '3', '4', '5', '6', '7', '8', '9'] as SpinnerSize[])(
            'applies size %s',
            async (size) => {
                const { container } = renderWithWrapper(Spinner, { size });
                const el = container.querySelector('.spinner');

                expect(el?.classList.contains(`spinner-size-${size}`)).toBe(true);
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
                const { container } = renderWithWrapper(Spinner, { color });
                const el = container.querySelector('.spinner');

                expect(el?.getAttribute('data-color')).toBe(color);
            }
        );

        test('does not set data-color when color is undefined', async () => {
            const { container } = renderWithWrapper(Spinner, {});
            const el = container.querySelector('.spinner');

            expect(el?.hasAttribute('data-color')).toBe(false);
        });
    });

    /* ------------------------------------------------- */
    /* Custom class merging                              */
    /* ------------------------------------------------- */

    describe('Custom class', () => {
        test('merges custom class with base classes', async () => {
            const { container } = renderWithWrapper(Spinner, { class: 'custom-class' });
            const el = container.querySelector('.spinner');

            expect(el?.classList.contains('spinner')).toBe(true);
            expect(el?.classList.contains('custom-class')).toBe(true);
        });
    });

    /* ------------------------------------------------- */
    /* Ref binding                                       */
    /* ------------------------------------------------- */

    describe('Ref binding', () => {
        test('binds ref correctly', async () => {
            let current: HTMLSpanElement | undefined;

            renderWithWrapper(Spinner, {
                get ref() { return current; },
                set ref(value) { current = value; }
            });

            await Promise.resolve();

            expect(current).toBeInstanceOf(HTMLSpanElement);
            expect(current?.classList.contains('spinner')).toBe(true);
        });
    });
});
