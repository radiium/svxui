<script lang="ts">
    import { useTabs } from '$lib/builders/experimental/tabs/tabs.svelte.js';
    import type { TabsProps } from '../types.js';

    let {
        value = $bindable(),
        onValueChange = undefined,
        disabled,
        orientation,
        activateOnFocus,
        loop,
        children
    }: TabsProps = $props();

    const tabs = useTabs({
        get value() {
            return value;
        },
        set value(newValue) {
            value = newValue;
        },
        get onValueChange() {
            return onValueChange;
        },
        get disabled() {
            return disabled;
        },
        get orientation() {
            return orientation;
        },
        get activateOnFocus() {
            return activateOnFocus;
        },
        get loop() {
            return loop;
        }
    });
</script>

{@render children?.(tabs)}
