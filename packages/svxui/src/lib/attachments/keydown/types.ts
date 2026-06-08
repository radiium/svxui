export type KeydownOptions = {
    /**
     * One or more keys to listen for. Matched against `KeyboardEvent.key`.
     * See https://developer.mozilla.org/en-US/docs/Web/API/UI_Events/Keyboard_event_key_values
     */
    key: string | string[];
    /**
     * Called when one of the specified keys is pressed.
     */
    onKeydown: (event: KeyboardEvent) => void;
    /**
     * Enable/disable the keydown listener.
     * @default true
     */
    enabled?: boolean;
    /**
     * Element on which to listen for keydown events. Defaults to the bound element if omitted.
     * @default undefined
     */
    eventTarget?: HTMLElement | Document | Window;
};
