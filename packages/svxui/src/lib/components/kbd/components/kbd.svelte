<script lang="ts">
    import type { KbdProps } from '../types.js';

    let { ref = $bindable(), color = undefined, size = '3', children, ...rest }: KbdProps = $props();

    let cssClass = $derived([rest.class, 'kbd', `kbd-size-${size}`]);
</script>

<kbd {...rest} bind:this={ref} class={cssClass} data-color={color}>
    {@render children?.()}
</kbd>

<style>
    .kbd {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        font-family: var(--default-font-family);
        font-weight: normal;
        vertical-align: text-top;
        white-space: nowrap;
        user-select: none;
        position: relative;
        top: -0.03em;
        min-width: 1.75em;
        height: fit-content;
        line-height: 1.7em;
        box-sizing: border-box;
        padding-left: 0.5em;
        padding-right: 0.5em;
        padding-bottom: 0.05em;
        word-spacing: -0.1em;
        border-radius: calc(var(--radius-factor) * 0.35em);
        font-size: var(--kbd-font-size);
        letter-spacing: var(--kbd-letter-spacing);
        color: var(--gray-12);
        background-color: var(--accent-a3);
        box-shadow: 0 0 0 0.075em var(--accent-a7);
        transition:
            box-shadow 0.12s,
            background-color 0.12s;

        /* Colors */
        &[data-color] {
            color: var(--accent-11);
        }

        /* Sizes */
        &.kbd-size-1 {
            --kbd-font-size: calc(var(--font-size-1) * 0.8);
            --kbd-letter-spacing: var(--letter-spacing-1);
        }
        &.kbd-size-2 {
            --kbd-font-size: calc(var(--font-size-2) * 0.8);
            --kbd-letter-spacing: var(--letter-spacing-2);
        }
        &.kbd-size-3 {
            --kbd-font-size: calc(var(--font-size-3) * 0.8);
            --kbd-letter-spacing: var(--letter-spacing-3);
        }
        &.kbd-size-4 {
            --kbd-font-size: calc(var(--font-size-4) * 0.8);
            --kbd-letter-spacing: var(--letter-spacing-4);
        }
        &.kbd-size-5 {
            --kbd-font-size: calc(var(--font-size-5) * 0.8);
            --kbd-letter-spacing: var(--letter-spacing-5);
        }
        &.kbd-size-6 {
            --kbd-font-size: calc(var(--font-size-6) * 0.8);
            --kbd-letter-spacing: var(--letter-spacing-6);
        }
        &.kbd-size-7 {
            --kbd-font-size: calc(var(--font-size-7) * 0.8);
            --kbd-letter-spacing: var(--letter-spacing-7);
        }
        &.kbd-size-8 {
            --kbd-font-size: calc(var(--font-size-8) * 0.8);
            --kbd-letter-spacing: var(--letter-spacing-8);
        }
        &.kbd-size-9 {
            --kbd-font-size: calc(var(--font-size-9) * 0.8);
            --kbd-letter-spacing: var(--letter-spacing-9);
        }
    }
</style>
