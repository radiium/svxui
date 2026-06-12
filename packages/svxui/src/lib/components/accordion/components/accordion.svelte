<script lang="ts" generics="Multiple extends boolean">
    import { useAccordion } from '$lib/builders/experimental/accordion/accordion.svelte.js';
    import type { AccordionProps } from '../types.js';

    let {
        value = $bindable(),
        onValueChange,
        defaultValue,
        multiple,
        disabled,
        orientation,
        collapsible,
        loop,
        children
    }: AccordionProps<Multiple> = $props();

    const accordion = useAccordion<Multiple>({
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
        get defaultValue() {
            return defaultValue;
        },
        get collapsible() {
            return collapsible;
        },
        get loop() {
            return loop;
        },
        get disabled() {
            return disabled;
        },
        get orientation() {
            return orientation;
        }
    });
</script>

{@render children?.(accordion)}
