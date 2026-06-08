export type ClickOutsideOptions = {
    /**
     * Called when click outside is detected on target.
     */
    onClickOutside?: (event: MouseEvent | PointerEvent) => void;
    /**
     * Enable/disable click outside.
     * @default true
     */
    enabled?: boolean;
    /**
     * Elements to ignore in click outside detection.
     * Can be an array of selector string or HTMLElement.
     * @default []
     */
    ignoreElements?: (HTMLElement | string | null | undefined)[];
    /**
     * Type of event that triggers the click outside detection.
     * @default 'pointerdown'
     */
    eventType?: 'pointerdown' | 'mousedown' | 'touchstart' | 'click';
    /**
     * Element on which to listen for events instead of document.
     * @default document
     */
    eventTarget?: Document | HTMLElement | string;
};
