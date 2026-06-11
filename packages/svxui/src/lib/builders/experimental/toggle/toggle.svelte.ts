import { SyncState } from '$lib/utilities/sync-state/sync-state.svelte.js';
import { Anatomy } from '../shared/anatomy.svelte.js';
import type { ToggleOptions, ToggleReturn } from './types.js';

export function useToggle(opts: ToggleOptions = {}): ToggleReturn {
    const anatomy = new Anatomy('toggle', ['root']);
    const rootPart = anatomy.parts.root();

    const disabled = $derived(opts.disabled ?? false);
    const pressedState = new SyncState<boolean>({
        default: opts.defaultPressed ?? false,
        onChange: opts.onPressedChange,
        ...('pressed' in opts && {
            get: () => opts.pressed ?? false,
            set: (v) => (opts.pressed = v)
        })
    });

    function toggle(): void {
        if (disabled) return;
        pressedState.current = !pressedState.current;
    }

    return {
        // State
        get pressed() {
            return pressedState.current;
        },
        set pressed(next) {
            pressedState.current = next;
        },
        get disabled() {
            return disabled;
        },
        toggle,
        // Anatomy
        get root() {
            return {
                [rootPart.dataAttr]: '',
                [rootPart.attachKey]: rootPart.attachRef,
                type: 'button' as const,
                'aria-pressed': pressedState.current,
                'aria-disabled': disabled ? true : undefined,
                'data-state': pressedState.current ? 'on' : 'off',
                'data-disabled': disabled ? '' : undefined,
                disabled,
                onclick: toggle
            };
        }
    };
}
