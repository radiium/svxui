/* eslint-disable svelte/prefer-svelte-reactivity */
export type SelectionMode = 'single' | 'multiple';

export type SharedStateOptions<T extends string = string> = {
    value?: T | Set<T> | null | (() => T | Set<T> | null);
    defaultValue?: T | Set<T> | null;
    mode?: SelectionMode | (() => SelectionMode);
    onChange?: (v: T | null | Set<T>) => void;
};

export type SharedState<T extends string = string> = {
    readonly mode: SelectionMode;
    isActive: (id: T) => boolean;
    select: (id: T) => void;
    deselect: (id: T) => void;
    toggle: (id: T) => void;
    readonly raw: T | null | Set<T>;
};

export function createSharedState<T extends string = string>(
    opts: SharedStateOptions<T>,
    fallback: T | null = null
): SharedState<T> {
    let internalSingle = $state<T | null>(
        (() => {
            const dv = opts.defaultValue;
            if (dv === undefined || dv instanceof Set) return fallback;
            return dv as T | null;
        })()
    );
    let internalMultiple = $state<Set<T>>(
        (() => {
            const dv = opts.defaultValue;
            if (dv instanceof Set) return dv as Set<T>;
            if (dv != null) return new Set([dv as T]);
            return new Set<T>();
        })()
    );

    function getMode(): SelectionMode {
        return typeof opts.mode === 'function' ? opts.mode() : (opts.mode ?? 'single');
    }

    function getRaw(): T | null | Set<T> {
        const controlled = typeof opts.value === 'function' ? opts.value() : opts.value;
        if (controlled !== undefined) return controlled ?? null;
        return getMode() === 'single' ? internalSingle : internalMultiple;
    }

    function isActive(id: T): boolean {
        const v = getRaw();
        if (v instanceof Set) return v.has(id);
        return v === id;
    }

    function select(id: T): void {
        const isControlled = opts.value !== undefined;
        if (getMode() === 'single') {
            if (getRaw() === id) return;
            if (!isControlled) internalSingle = id;
            opts.onChange?.(id);
        } else {
            const current = getRaw() as Set<T>;
            if (current.has(id)) return;
            const next = new Set(current);
            next.add(id);
            if (!isControlled) internalMultiple = next;
            opts.onChange?.(next);
        }
    }

    function deselect(id: T): void {
        const isControlled = opts.value !== undefined;
        if (getMode() === 'single') {
            if (getRaw() !== id) return;
            if (!isControlled) internalSingle = null;
            opts.onChange?.(null);
        } else {
            const current = getRaw() as Set<T>;
            if (!current.has(id)) return;
            const next = new Set(current);
            next.delete(id);
            if (!isControlled) internalMultiple = next;
            opts.onChange?.(next);
        }
    }

    function toggle(id: T): void {
        if (isActive(id)) deselect(id);
        else select(id);
    }

    return {
        get mode() {
            return getMode();
        },
        get raw() {
            return getRaw();
        },
        isActive,
        select,
        deselect,
        toggle
    };
}
