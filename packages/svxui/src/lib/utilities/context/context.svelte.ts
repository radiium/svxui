import { getContext, hasContext, setContext } from 'svelte';

/**
 * A type-safe wrapper around Svelte's Context API.
 */
export class Context<TContext> {
    readonly #name: string;
    readonly #key: symbol;

    constructor(name: string) {
        this.#name = name;
        this.#key = Symbol(name);
    }

    /**
     * Raw context symbol key. Prefer `exists()`, `get()`, `getOr()`, and `set()` — using it directly bypasses type safety.
     * @internal
     */
    get key(): symbol {
        return this.#key;
    }

    /**
     * Checks whether this has been set in the context of a parent component.
     *
     * Must be called during component initialisation.
     */
    exists(): boolean {
        return hasContext(this.#key);
    }

    /**
     * Retrieves the context that belongs to the closest parent component.
     *
     * Must be called during component initialisation.
     *
     * @throws An error if the context does not exist.
     */
    get(): TContext {
        const context: TContext | undefined = getContext(this.#key);
        if (context === undefined) {
            throw new Error(`Context "${this.#name}" not found`);
        }
        return context;
    }

    /**
     * Retrieves the context that belongs to the closest parent component,
     * or the given fallback value if the context does not exist.
     *
     * Must be called during component initialisation.
     *
     * @param fallback Value returned when the context does not exist.
     */
    getOr<TFallback>(fallback: TFallback): TContext | TFallback {
        const context: TContext | undefined = getContext(this.#key);
        if (context === undefined) {
            return fallback;
        }
        return context;
    }

    /**
     * Associates the given value with the current component and returns it.
     *
     * Must be called during component initialisation.
     *
     * @param context Value to store in the context.
     */
    set(context: TContext): TContext {
        return setContext(this.#key, context);
    }
}
