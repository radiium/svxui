export type MutationObserverOptions = {
    /**
     * Called when mutatation detected.
     */
    onMutation?: (mutations: MutationRecord[], observer: MutationObserver) => void;
    /**
     * Enable/disable mutation observer
     * @default true
     */
    enabled?: boolean;
    /**
     * Custom options for mutation observer
     */
    observerOptions?: MutationObserverInit;
};
