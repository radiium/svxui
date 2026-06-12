import type { Orientation } from '$lib/shared.types';

export type TabsOptions = {
    /**
     * Controlled active tab value.
     */
    value?: string;
    /**
     * Called when the active tab changes.
     */
    onValueChange?: (value: string | undefined) => void;
    /**
     * Initial active tab for uncontrolled usage.
     */
    defaultValue?: string;
    /**
     * The orientation for keyboard navigation.
     * @default 'horizontal'
     */
    orientation?: Orientation;
    /**
     * Cycles keyboard navigation back to start/end.
     * @default true
     */
    loop?: boolean;
    /**
     * Activates the tab on keyboard focus.
     * @default true
     */
    activateOnFocus?: boolean;
    /**
     * Disables all tabs.
     * @default false
     */
    disabled?: boolean;
};

export type TabsReturn = {
    /**
     * Currently active tab value.
     */
    value: string | undefined;
    /**
     * Whether all tabs are disabled.
     */
    readonly disabled: boolean;
    /**
     * The tabs orientation.
     */
    readonly orientation: Orientation;
    /**
     * Whether a tab activates on keyboard focus.
     */
    readonly activateOnFocus: boolean;
    /**
     * Whether keyboard navigation loops.
     */
    readonly loop: boolean;
    /**
     * Returns whether a given tab is active.
     */
    isActive: (value: string) => boolean;
    /**
     * Activate a tab by value. No-op when disabled.
     */
    activate: (value: string) => void;
    /**
     * Spread onto the tabs root element.
     */
    readonly root: Record<string, unknown>;
    /**
     * Spread onto the tab trigger list element.
     */
    readonly triggerlist: Record<string, unknown>;
    /**
     * Returns attrs and state for a specific tab trigger button.
     */
    trigger: (
        value: string,
        opts?: { disabled?: boolean }
    ) => Record<string, unknown> & { readonly active: boolean };
    /**
     * Returns attrs and state for a specific tab content panel.
     */
    content: (
        value: string,
        opts?: { disabled?: boolean }
    ) => Record<string, unknown> & { readonly active: boolean };
};
