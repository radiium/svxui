import type { Color, Mode, Radius, Theme } from '$lib/shared.types.js';
import { ThemeLight, ThemeSystem } from '../constants.js';
import { type ThemeContext, type ThemeScopeAttributes, type ThemeScopeStateOptions } from '../types.js';

/**
 * Manages a nested theme scope. Each value falls back to the parent
 * {@link ThemeContext} when not explicitly overridden. Implements {@link ThemeContext}.
 */
export class ThemeScopeState implements ThemeContext {
    #props: ThemeScopeStateOptions = $state({});
    #parent: ThemeContext;

    constructor(options: ThemeScopeStateOptions, parent: ThemeContext) {
        this.#props = options;
        this.#parent = parent;
    }

    /** Active display mode, falling back to the parent scope. */
    get mode(): Mode {
        return this.#props.mode ?? this.#parent.mode;
    }

    /** Active accent color, falling back to the parent scope. */
    get color(): Color {
        return this.#props.color ?? this.#parent.color;
    }

    /** Active border-radius scale, falling back to the parent scope. */
    get radius(): Radius {
        return this.#props.radius ?? this.#parent.radius;
    }

    /** OS color-scheme, delegated to the root context. */
    get system(): Theme | undefined {
        return this.#parent.system;
    }

    /** Resolved theme — always `light` or `dark`, never `system`. */
    get theme(): Theme {
        const m = this.mode;
        return m === ThemeSystem ? (this.system ?? ThemeLight) : m;
    }

    /** Whether to apply the background color token to the scope element. */
    get hasBackground(): boolean {
        return this.#props.hasBackground ?? true;
    }

    /** Data-attributes written to the `ThemeScope` DOM element. */
    get attrs(): ThemeScopeAttributes {
        return {
            'data-theme-scope': '',
            'data-theme': this.theme,
            'data-radius': this.radius,
            'data-color': this.color,
            'data-has-background': this.hasBackground ? '' : undefined
        };
    }
}
