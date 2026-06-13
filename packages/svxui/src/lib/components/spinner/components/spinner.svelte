<script lang="ts">
    import type { SpinnerProps } from '../types.js';

    let {
        ref = $bindable(),
        color = undefined,
        size = '3',
        loading = true,
        children,
        ...rest
    }: SpinnerProps = $props();

    let cssClass = $derived([rest.class, 'spinner', `spinner-size-${size}`]);
</script>

{#if loading || !children}
    <span {...rest} bind:this={ref} class={cssClass} data-color={color} role="img">
        <span class="spinner-leaf"></span>
        <span class="spinner-leaf"></span>
        <span class="spinner-leaf"></span>
        <span class="spinner-leaf"></span>
        <span class="spinner-leaf"></span>
        <span class="spinner-leaf"></span>
        <span class="spinner-leaf"></span>
        <span class="spinner-leaf"></span>
    </span>
{:else}
    {@render children?.()}
{/if}

<style>
    .spinner {
        --spinner-animation-duration: 800ms;
        --spinner-opacity: 0.65;

        display: block;
        position: relative;
        opacity: var(--spinner-opacity);

        .spinner-leaf {
            position: absolute;
            top: 0;
            left: calc(50% - 12.5% / 2);
            width: 12.5%;
            height: 100%;
            animation: spinner-leaf-fade var(--spinner-animation-duration) linear infinite;

            &::before {
                content: '';
                display: block;
                width: 100%;
                height: 30%;
                border-radius: var(--radius-1);
                background-color: currentColor;
            }

            &:nth-child(1) {
                transform: rotate(0deg);
                animation-delay: calc(-8 / 8 * var(--spinner-animation-duration));
            }
            &:nth-child(2) {
                transform: rotate(45deg);
                animation-delay: calc(-7 / 8 * var(--spinner-animation-duration));
            }
            &:nth-child(3) {
                transform: rotate(90deg);
                animation-delay: calc(-6 / 8 * var(--spinner-animation-duration));
            }
            &:nth-child(4) {
                transform: rotate(135deg);
                animation-delay: calc(-5 / 8 * var(--spinner-animation-duration));
            }
            &:nth-child(5) {
                transform: rotate(180deg);
                animation-delay: calc(-4 / 8 * var(--spinner-animation-duration));
            }
            &:nth-child(6) {
                transform: rotate(225deg);
                animation-delay: calc(-3 / 8 * var(--spinner-animation-duration));
            }
            &:nth-child(7) {
                transform: rotate(270deg);
                animation-delay: calc(-2 / 8 * var(--spinner-animation-duration));
            }
            &:nth-child(8) {
                transform: rotate(315deg);
                animation-delay: calc(-1 / 8 * var(--spinner-animation-duration));
            }
        }

        /* Colors */
        &[data-color] {
            color: var(--accent-11);
        }

        /* Sizes */
        &.spinner-size-1 {
            width: var(--space-3);
            height: var(--space-3);
        }
        &.spinner-size-2 {
            width: var(--space-4);
            height: var(--space-4);
        }
        &.spinner-size-3 {
            width: calc(1.25 * var(--space-4));
            height: calc(1.25 * var(--space-4));
        }
        &.spinner-size-4 {
            width: var(--space-6);
            height: var(--space-6);
        }
        &.spinner-size-5 {
            width: var(--space-7);
            height: var(--space-7);
        }
        &.spinner-size-6 {
            width: var(--space-8);
            height: var(--space-8);
        }
        &.spinner-size-7 {
            width: var(--space-9);
            height: var(--space-9);
        }
        &.spinner-size-8 {
            width: calc(1.25 * var(--space-9));
            height: calc(1.25 * var(--space-9));
        }
        &.spinner-size-9 {
            width: calc(1.5 * var(--space-9));
            height: calc(1.5 * var(--space-9));
        }
    }

    @keyframes spinner-leaf-fade {
        from {
            opacity: 1;
        }
        to {
            opacity: 0.25;
        }
    }
</style>
