import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Context } from './context.svelte.js';

const store = new Map<symbol, unknown>();

vi.mock('svelte', () => ({
    hasContext: (key: symbol) => store.has(key),
    getContext: (key: symbol) => store.get(key),
    setContext: (key: symbol, value: unknown) => {
        store.set(key, value);
        return value;
    }
}));

describe('Context', () => {
    beforeEach(() => {
        store.clear();
    });

    describe('key', () => {
        it('exposes a symbol key', () => {
            const ctx = new Context<string>('test');
            expect(typeof ctx.key).toBe('symbol');
        });

        it('each instance gets a unique key even with the same name', () => {
            const a = new Context<string>('same');
            const b = new Context<string>('same');
            expect(a.key).not.toBe(b.key);
        });
    });

    describe('exists()', () => {
        it('returns false when not set', () => {
            const ctx = new Context<string>('test');
            expect(ctx.exists()).toBe(false);
        });

        it('returns true after set()', () => {
            const ctx = new Context<string>('test');
            ctx.set('hello');
            expect(ctx.exists()).toBe(true);
        });
    });

    describe('get()', () => {
        it('returns the stored value', () => {
            const ctx = new Context<string>('test');
            ctx.set('hello');
            expect(ctx.get()).toBe('hello');
        });

        it('throws with the context name when not set', () => {
            const ctx = new Context<string>('my-ctx');
            expect(() => ctx.get()).toThrow('Context "my-ctx" not found');
        });
    });

    describe('getOr()', () => {
        it('returns the fallback when context is not set', () => {
            const ctx = new Context<string>('test');
            expect(ctx.getOr('fallback')).toBe('fallback');
        });

        it('returns the stored value when set', () => {
            const ctx = new Context<string>('test');
            ctx.set('hello');
            expect(ctx.getOr('fallback')).toBe('hello');
        });

        it('fallback can be a different type', () => {
            const ctx = new Context<string>('test');
            const result = ctx.getOr(null);
            expect(result).toBeNull();
        });
    });

    describe('set()', () => {
        it('stores and returns the value', () => {
            const ctx = new Context<string>('test');
            const result = ctx.set('hello');
            expect(result).toBe('hello');
            expect(ctx.get()).toBe('hello');
        });

        it('can overwrite a previously set value', () => {
            const ctx = new Context<string>('test');
            ctx.set('first');
            ctx.set('second');
            expect(ctx.get()).toBe('second');
        });

        it('works with complex object types', () => {
            const ctx = new Context<{ count: number }>('obj');
            ctx.set({ count: 42 });
            expect(ctx.get()).toEqual({ count: 42 });
        });
    });

    it('two instances with different names are independent', () => {
        const ctxA = new Context<string>('a');
        const ctxB = new Context<string>('b');
        ctxA.set('valueA');
        expect(ctxB.exists()).toBe(false);
        expect(() => ctxB.get()).toThrow();
    });
});
