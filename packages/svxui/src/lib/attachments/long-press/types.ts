export type LongPressOptions = {
    /**
     * Called when the long press threshold is reached.
     */
    onLongPressStart?: (event: PointerEvent) => void;
    /**
     * Called when the pointer is released after a long press.
     */
    onLongPressEnd?: (event: PointerEvent) => void;
    /**
     * Enable/disable long press detection.
     * @default true
     */
    enabled?: boolean;
    /**
     * Delay in milliseconds before the long press is triggered.
     * @default 800
     */
    delay?: number;
};
