import { on } from 'svelte/events';
import { createSubscriber } from 'svelte/reactivity';
import { MODIFIERS_KEYS } from './internals/modifiers-keys.js';
import type { KeyboardBinding } from './types.js';

/**
 * Tracks active keyboard keys and handles hotkey combinations with callback bindings.
 */
export class KeyboardState {
    readonly #pressedKeys = new Set<string>();
    readonly #bindings = new Set<KeyboardBinding>();
    readonly #activeBindings = new Set<KeyboardBinding>();

    readonly #subscribe?: () => void;

    constructor() {
        if (typeof window === 'undefined') return;

        this.#subscribe = createSubscriber((update) => {
            const offs = [
                on(window, 'keydown', (event) => this.#onKeydown(update, event)),
                on(window, 'keyup', (event) => this.#onKeyup(update, event)),
                on(window, 'blur', () => this.#onBlur(update)),
                on(document, 'visibilitychange', () => this.#onVisibilitychange(update))
            ];

            return () => {
                offs.forEach((off) => off());
            };
        });
    }

    #onKeydown = (update: () => void, event: KeyboardEvent) => {
        if (event.repeat) return;

        let changed = false;
        const key = event.key.toLowerCase();
        const isModifier = MODIFIERS_KEYS.includes(key);

        // Pressing a regular key retains only that key plus any modifiers.
        // Any modifier change disables regular key presses.
        // Normal key → only one active at a time
        if (!isModifier) {
            for (const item of [...this.#pressedKeys]) {
                if (!MODIFIERS_KEYS.includes(item)) {
                    this.#pressedKeys.delete(item);
                    changed = true;
                }
            }
        }

        if (!this.#pressedKeys.has(key)) {
            this.#pressedKeys.add(key);
            changed = true;
        }

        for (const binding of this.#bindings) {
            if (
                binding.combo.length === this.#pressedKeys.size &&
                binding.combo.every((comboKey) => this.#pressedKeys.has(comboKey))
            ) {
                if (!this.#activeBindings.has(binding)) {
                    this.#activeBindings.add(binding);
                    binding.callback(event);
                }
            }
        }

        if (changed) {
            update();
        }
    };

    #onKeyup = (update: () => void, event: KeyboardEvent) => {
        let changed = false;
        const key = event.key.toLowerCase();
        const isModifier = MODIFIERS_KEYS.includes(key);

        if (isModifier) {
            for (const item of [...this.#pressedKeys]) {
                if (!MODIFIERS_KEYS.includes(item)) {
                    this.#pressedKeys.delete(item);
                    changed = true;
                }
            }
        }

        // Regular key removal
        if (this.#pressedKeys.has(key)) {
            this.#pressedKeys.delete(key);
            changed = true;
        }

        for (const binding of [...this.#activeBindings]) {
            if (!binding.combo.every((k) => this.#pressedKeys.has(k))) {
                this.#activeBindings.delete(binding);
            }
        }

        if (changed) {
            update();
        }
    };

    #onBlur = (update: () => void) => {
        const hadState = this.#pressedKeys.size > 0 || this.#activeBindings.size > 0;
        this.#pressedKeys.clear();
        this.#activeBindings.clear();
        if (hadState) update();
    };

    #onVisibilitychange = (update: () => void) => {
        const hadState = this.#pressedKeys.size > 0 || this.#activeBindings.size > 0;
        if (document.visibilityState === 'hidden') {
            this.#pressedKeys.clear();
        }
        this.#activeBindings.clear();
        if (hadState) update();
    };

    #normalize = (keys: string | string[]) => {
        const combo = Array.isArray(keys) ? keys : keys.split('+');
        return combo.map((key) => {
            const k = key.toLowerCase();
            if (k === ' ' || k.trim() === 'space') return ' ';
            return k.trim();
        });
    };

    /**
     * All active keys
     */
    get all() {
        this.#subscribe?.();
        return [...this.#pressedKeys];
    }

    /**
     * Check if a key combination is active or not
     * @param keys Key or key combination (e.g. `'ctrl+z'` or `['ctrl', 'z']`)
     */
    has = (keys: string | string[]) => {
        this.#subscribe?.();
        const combo = this.#normalize(keys);
        return (
            combo.length === this.#pressedKeys.size && //
            combo.every((key) => this.#pressedKeys.has(key))
        );
    };

    /**
     * Register a listener for a key combination
     * @param keys Key or key combination (e.g. `'ctrl+z'` or `['ctrl', 'z']`)
     * @param callback Called once when the combination becomes active
     */
    on = (keys: string | string[], callback: (event: KeyboardEvent) => void) => {
        this.#subscribe?.();

        const binding = {
            combo: this.#normalize(keys),
            callback
        };

        this.#bindings.add(binding);

        return () => {
            this.#bindings.delete(binding);
        };
    };
}
