export type IntersectionObserverOptions = {
    /**
     * Called when an intersection change is detected.
     */
    onIntersection?: (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => void;
    /**
     * Enable/disable intersection observer.
     * @default true
     */
    enabled?: boolean;
    /**
     * Custom options for intersection observer.
     * @default { threshold: 0.5 }
     */
    observerOptions?: IntersectionObserverInit;
};
