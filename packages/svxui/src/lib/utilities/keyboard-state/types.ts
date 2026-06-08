/**
 * A registered key combination binding with its associated callback.
 */
export type KeyboardBinding = {
    /**
     * Normalized array of keys that form the combination (e.g. `['control', 'a']`).
     */
    combo: string[];
    /**
     * Called once when the combination becomes active.
     */
    callback: (event: KeyboardEvent) => void;
};
