<script lang="ts" generics="Multiple extends boolean">
    import { useListbox } from '$lib/builders/listbox/listbox.svelte.js';
    import type { ListboxProps } from '../types.js';

    let {
        value = $bindable(),
        onValueChange = undefined,
        multiple = false as Multiple,
        disabled = false,
        loop = false,
        activateOnFocus = false,
        orientation = 'vertical',
        children
    }: ListboxProps<Multiple> = $props();

    const listbox = useListbox<Multiple>({
        get value() {
            return value;
        },
        set value(newValue) {
            value = newValue;
        },
        get onValueChange() {
            return onValueChange;
        },
        get multiple() {
            return multiple;
        },
        get disabled() {
            return disabled;
        },
        get loop() {
            return loop;
        },
        get activateOnFocus() {
            return activateOnFocus;
        },
        get orientation() {
            return orientation;
        }
    });
</script>

{@render children?.(listbox)}
