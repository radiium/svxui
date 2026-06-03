export type LongPressOptions = {
    /**
     * Called when longpress starts (after delay)
     */
    onLongPressStart?: (event: PointerEvent) => void;
    /**
     * Called when longpress is released
     */
    onLongPressEnd?: (event: PointerEvent) => void;
    /**
     * Enable/disable longpress
     * @default true
     */
    enabled?: boolean;
    /**
     * Time in milliseconds before start longpress
     * @default 800
     */
    delay?: number;
};
