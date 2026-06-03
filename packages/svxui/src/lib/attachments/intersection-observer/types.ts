export type IntersectionObserverOptions = {
    /**
     * Called when intersection detected.
     */
    onIntersection?: (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => void;
    /**
     * Enable/disable intersection observer.
     * @default true
     */
    enabled?: boolean;
    /**
     * Custom options for intersection observer.
     */
    observerOptions?: IntersectionObserverInit;
};
