export type ResizeObserverOptions = {
    /**
     * Called when a size change is detected on the observed element.
     */
    onResize?: (entries: ResizeObserverEntry[], observer: ResizeObserver) => void;
    /**
     * Enable/disable resize observer.
     * @default true
     */
    enabled?: boolean;
    /**
     * Custom options for resize observer.
     */
    observerOptions?: { box?: ResizeObserverBoxOptions };
};
