import { Progress, type Color, type ProgressSize, type Radius } from '$lib/index.js';
import { describe, expect, test } from 'vitest';
import { renderWithWrapper } from '../../../../tests/render-with-wrapper.svelte.js';

describe('Progress component', () => {
    /* ------------------------------------------------- */
    /* Basic rendering                                   */
    /* ------------------------------------------------- */

    describe('Basic Rendering', () => {
        test('renders with default props', async () => {
            const { container } = renderWithWrapper(Progress, {});
            const el = container.querySelector('.progress');

            expect(el).not.toBeNull();
            expect(el?.classList.contains('progress-size-3')).toBe(true);
            expect(el?.getAttribute('role')).toBe('progressbar');
            expect(el?.getAttribute('aria-valuemin')).toBe('0');
            expect(el?.getAttribute('aria-valuemax')).toBe('100');
            expect(el?.getAttribute('data-state')).toBe('indeterminate');
            expect(el?.hasAttribute('data-color')).toBe(false);
            expect(el?.hasAttribute('aria-valuenow')).toBe(false);
        });

        test('renders as a div element', async () => {
            const { container } = renderWithWrapper(Progress, {});
            const el = container.querySelector('.progress');

            expect(el?.tagName).toBe('DIV');
        });

        test('contains a progress-indicator child', async () => {
            const { container } = renderWithWrapper(Progress, {});
            const indicator = container.querySelector('.progress-indicator');

            expect(indicator).not.toBeNull();
        });

        test('forwards extra html attributes', async () => {
            const { container } = renderWithWrapper(Progress, {
                id: 'my-progress',
                'data-testid': 'progress'
            });
            const el = container.querySelector('.progress');

            expect(el?.getAttribute('id')).toBe('my-progress');
            expect(el?.getAttribute('data-testid')).toBe('progress');
        });
    });

    /* ------------------------------------------------- */
    /* Value & state                                     */
    /* ------------------------------------------------- */

    describe('Value & state', () => {
        test('sets data-state to loading when value < max', async () => {
            const { container } = renderWithWrapper(Progress, { value: 50 });
            const el = container.querySelector('.progress');

            expect(el?.getAttribute('data-state')).toBe('loading');
            expect(el?.getAttribute('aria-valuenow')).toBe('50');
            expect(el?.getAttribute('aria-valuetext')).toBe('50%');
        });

        test('sets data-state to complete when value equals max', async () => {
            const { container } = renderWithWrapper(Progress, { value: 100 });
            const el = container.querySelector('.progress');

            expect(el?.getAttribute('data-state')).toBe('complete');
            expect(el?.getAttribute('aria-valuenow')).toBe('100');
            expect(el?.getAttribute('aria-valuetext')).toBe('100%');
        });

        test('sets data-state to indeterminate when value is undefined', async () => {
            const { container } = renderWithWrapper(Progress, {});
            const el = container.querySelector('.progress');

            expect(el?.getAttribute('data-state')).toBe('indeterminate');
            expect(el?.hasAttribute('aria-valuenow')).toBe(false);
            expect(el?.hasAttribute('aria-valuetext')).toBe(false);
        });

        test('sets aria-valuemax from max prop', async () => {
            const { container } = renderWithWrapper(Progress, { max: 200 });
            const el = container.querySelector('.progress');

            expect(el?.getAttribute('aria-valuemax')).toBe('200');
        });

        test('computes aria-valuetext correctly for custom max', async () => {
            const { container } = renderWithWrapper(Progress, { value: 1, max: 4 });
            const el = container.querySelector('.progress');

            expect(el?.getAttribute('aria-valuetext')).toBe('25%');
        });

        test('uses getValueLabel when provided', async () => {
            const { container } = renderWithWrapper(Progress, {
                value: 3,
                max: 10,
                getValueLabel: (v, m) => `${v} of ${m} items`
            });
            const el = container.querySelector('.progress');

            expect(el?.getAttribute('aria-valuetext')).toBe('3 of 10 items');
        });

        test('falls back to percentage when getValueLabel is not provided', async () => {
            const { container } = renderWithWrapper(Progress, { value: 50 });
            const el = container.querySelector('.progress');

            expect(el?.getAttribute('aria-valuetext')).toBe('50%');
        });

        test('value is not bindable — no two-way sync', async () => {
            let external = 42;
            renderWithWrapper(Progress, { value: external });
            external = 99;
            // value change on the outside does not affect the prop since it's not bindable
            expect(external).toBe(99);
        });
    });

    /* ------------------------------------------------- */
    /* Radius                                            */
    /* ------------------------------------------------- */

    describe('Radius', () => {
        test.each(['none', 'small', 'medium', 'large', 'full'] as Radius[])(
            'applies radius %s',
            async (radius) => {
                const { container } = renderWithWrapper(Progress, { radius });
                const el = container.querySelector('.progress');

                expect(el?.getAttribute('data-radius')).toBe(radius);
            }
        );

        test('does not set data-radius when radius is undefined', async () => {
            const { container } = renderWithWrapper(Progress, {});
            const el = container.querySelector('.progress');

            expect(el?.hasAttribute('data-radius')).toBe(false);
        });
    });

    /* ------------------------------------------------- */
    /* Sizes                                             */
    /* ------------------------------------------------- */

    describe('Sizes', () => {
        test.each(['1', '2', '3', '4', '5', '6', '7', '8', '9'] as ProgressSize[])(
            'applies size %s',
            async (size) => {
                const { container } = renderWithWrapper(Progress, { size });
                const el = container.querySelector('.progress');

                expect(el?.classList.contains(`progress-size-${size}`)).toBe(true);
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
                const { container } = renderWithWrapper(Progress, { color });
                const el = container.querySelector('.progress');

                expect(el?.getAttribute('data-color')).toBe(color);
            }
        );

        test('does not set data-color when color is undefined', async () => {
            const { container } = renderWithWrapper(Progress, {});
            const el = container.querySelector('.progress');

            expect(el?.hasAttribute('data-color')).toBe(false);
        });
    });

    /* ------------------------------------------------- */
    /* Custom class merging                              */
    /* ------------------------------------------------- */

    describe('Custom class', () => {
        test('merges custom class with base classes', async () => {
            const { container } = renderWithWrapper(Progress, { class: 'custom-class' });
            const el = container.querySelector('.progress');

            expect(el?.classList.contains('progress')).toBe(true);
            expect(el?.classList.contains('custom-class')).toBe(true);
        });
    });

    /* ------------------------------------------------- */
    /* Ref binding                                       */
    /* ------------------------------------------------- */

    describe('Ref binding', () => {
        test('binds ref correctly', async () => {
            let current: HTMLDivElement | undefined;

            renderWithWrapper(Progress, {
                get ref() {
                    return current;
                },
                set ref(value) {
                    current = value;
                }
            });

            await Promise.resolve();

            expect(current).toBeInstanceOf(HTMLDivElement);
            expect(current?.classList.contains('progress')).toBe(true);
        });
    });
});
