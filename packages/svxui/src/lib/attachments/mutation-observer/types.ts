export type MutationObserverOptions = {
    /**
     * Called when a mutation is detected.
     */
    onMutation?: (mutations: MutationRecord[], observer: MutationObserver) => void;
    /**
     * Enable/disable mutation observer.
     * @default true
     */
    enabled?: boolean;
    /**
     * Custom options for mutation observer.
     * @default { childList: true, subtree: false, attributes: false, characterData: false }
     */
    observerOptions?: MutationObserverInit;
};
