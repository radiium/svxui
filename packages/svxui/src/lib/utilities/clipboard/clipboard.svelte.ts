import { isBrowser } from '$lib/internals/is.js';
import type { ClipBoardOptions } from './types.js';

/**
 * A clipboard utility that handles copy/read operations, availability checks, and reactive copy state with error handling.
 */
export class Clipboard {
    #isSupported = $state(false);
    #isCopying = $state(false);
    readonly #isCopyingDuration: number;
    #isCopyingTimeout: ReturnType<typeof setTimeout> | undefined = undefined;
    #error = $state<string | null>(null);

    constructor(options?: ClipBoardOptions) {
        const { copyingDuration = 2500 } = options ?? {};
        this.#isCopyingDuration = copyingDuration;

        this.#checkAvailability();
    }

    /**
     * Indicates whether the clipboard can be used in the current context.
     * Requires both API support and a secure context (HTTPS or localhost).
     */
    get isAvailable() {
        return this.#isSupported && (isBrowser() ? window.isSecureContext : false);
    }

    /**
     * Indicates whether a copy operation is active.
     * This state remains true for the configured copyingDuration.
     */
    get isCopying() {
        return this.#isCopying;
    }

    /**
     * Contains the last clipboard error, if any.
     */
    get error() {
        return this.#error;
    }

    #checkAvailability(): void {
        this.#isSupported = !!(
            isBrowser() &&
            navigator?.clipboard &&
            typeof navigator.clipboard.writeText === 'function' &&
            typeof navigator.clipboard.readText === 'function'
        );
    }

    /**
     * Copy text to the clipboard.
     * @param text The text to write to the clipboard
     * @returns `true` on success, `false` if the clipboard is unavailable or the write fails
     */
    async copy(text: string): Promise<boolean> {
        this.#error = null;
        this.#isCopying = true;

        try {
            if (!this.isAvailable) {
                throw new Error('Clipboard not available');
            }

            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            this.#error = err instanceof Error ? err.message : 'Error during copying';
            console.error('Clipboard error:', err);
            return false;
        } finally {
            clearTimeout(this.#isCopyingTimeout);
            this.#isCopyingTimeout = setTimeout(() => (this.#isCopying = false), this.#isCopyingDuration);
        }
    }

    /**
     * Read text from the clipboard.
     * @returns The clipboard text, or `null` if unavailable or the read fails
     */
    async read(): Promise<string | null> {
        this.#error = null;

        try {
            if (!this.isAvailable) {
                throw new Error('Clipboard not available');
            }

            const text = await navigator.clipboard.readText();
            return text;
        } catch (err) {
            this.#error = err instanceof Error ? err.message : 'Error during reading';
            console.error('Clipboard error:', err);
            return null;
        }
    }

    /**
     * Clear the last clipboard error.
     */
    clearError(): void {
        this.#error = null;
    }
}
