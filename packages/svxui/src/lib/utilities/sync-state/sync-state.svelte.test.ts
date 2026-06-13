import { describe, expect, it, vi } from 'vitest';
import { SyncState } from './sync-state.svelte.js';

describe('SyncState – uncontrolled', () => {
    it('initializes with the default value', () => {
        const state = new SyncState<string>({ default: 'hello' });
        expect(state.current).toBe('hello');
    });

    it('updates internal value on set', () => {
        const state = new SyncState<string>({ default: 'a' });
        state.current = 'b';
        expect(state.current).toBe('b');
    });

    it('works with null default', () => {
        const state = new SyncState<string | null>({ default: null });
        expect(state.current).toBeNull();
        state.current = 'x';
        expect(state.current).toBe('x');
    });

    it('calls onChange on set', () => {
        const onChange = vi.fn();
        const state = new SyncState<number>({ default: 0, onChange });

        state.current = 42;

        expect(onChange).toHaveBeenCalledOnce();
        expect(onChange).toHaveBeenCalledWith(42);
    });

    it('calls onChange on every set', () => {
        const onChange = vi.fn();
        const state = new SyncState<number>({ default: 0, onChange });

        state.current = 1;
        state.current = 2;

        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange).toHaveBeenLastCalledWith(2);
    });
});

describe('SyncState – controlled', () => {
    it('reads from the value getter', () => {
        let external = $state('controlled');
        const state = new SyncState<string>({
            default: 'ignored',
            get value() {
                return external;
            },
            set value(v) {
                external = v;
            }
        });

        expect(state.current).toBe('controlled');
    });

    it('writes via the value setter', () => {
        let external = 'a';
        const state = new SyncState<string>({
            default: 'ignored',
            get value() {
                return external;
            },
            set value(v) {
                external = v;
            }
        });

        state.current = 'b';

        expect(external).toBe('b');
        expect(state.current).toBe('b');
    });

    it('does not update internal value in controlled mode', () => {
        let external = $state('a');
        const state = new SyncState<string>({
            default: 'default',
            get value() {
                return external;
            },
            set value(v) {
                external = v;
            }
        });

        state.current = 'b';
        external = 'default'; // reset external

        // reads from getter, not internal
        expect(state.current).toBe('default');
    });

    it('calls onChange on set', () => {
        const onChange = vi.fn();
        let external = $state('a');
        const state = new SyncState<string>({
            default: 'ignored',
            get value() {
                return external;
            },
            set value(v) {
                external = v;
            },
            onChange
        });

        state.current = 'b';

        expect(onChange).toHaveBeenCalledOnce();
        expect(onChange).toHaveBeenCalledWith('b');
    });
});

describe('SyncState – controlled detection', () => {
    it('is uncontrolled when value is absent', () => {
        const state = new SyncState<boolean>({ default: false });
        state.current = true;
        expect(state.current).toBe(true);
    });

    it('is controlled only when value getter/setter is provided', () => {
        let external = $state(false);
        const state = new SyncState<boolean>({
            default: false,
            get value() {
                return external;
            },
            set value(v) {
                external = v;
            }
        });

        state.current = true;
        expect(external).toBe(true);
    });
});
