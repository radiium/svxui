<script lang="ts">
    import { isNumber } from '$lib/internals/is.js';
    import type { ProgressProps } from '../types.js';

    let {
        ref = $bindable(),
        value = undefined,
        max = 100,
        color = undefined,
        radius = undefined,
        size = '3',
        getValueLabel = undefined,
        ...rest
    }: ProgressProps = $props();

    function isValidValueNumber(val: unknown, m: number): val is number {
        return isNumber(val) && !isNaN(val) && val <= m && val >= 0;
    }
    function isValidMaxNumber(m: unknown): m is number {
        return isNumber(m) && !isNaN(m) && m > 0;
    }

    function getProgressState(
        value: number | undefined | null,
        maxValue: number
    ): 'indeterminate' | 'complete' | 'loading' {
        return value == null ? 'indeterminate' : value === maxValue ? 'complete' : 'loading';
    }

    const valueText = $derived(
        isValidMaxNumber(max) && isValidValueNumber(value, max)
            ? getValueLabel
                ? getValueLabel(value, max)
                : `${Math.round((value / max) * 100)}%`
            : undefined
    );

    let cssClass = $derived([rest.class, 'progress', `progress-size-${size}`]);
</script>

<div
    {...rest}
    bind:this={ref}
    class={cssClass}
    role="progressbar"
    aria-valuemin={0}
    aria-valuemax={max}
    aria-valuenow={isNumber(value) ? value : undefined}
    aria-valuetext={valueText}
    data-state={getProgressState(value, max)}
    data-value={value ?? undefined}
    data-max={max}
    data-color={color}
    data-radius={radius}
    style:--progress-value={value}
    style:--progress-max={max}
>
    <div class="progress-indicator"></div>
</div>

<style>
    .progress {
        --progress-value: 0;
        --progress-max: 100;

        pointer-events: none;
        height: var(--progress-height);
        border-radius: max(
            calc(var(--radius-factor) * var(--progress-height) / 3),
            calc(var(--radius-factor) * var(--radius-thumb))
        );
        flex-grow: 1;
        position: relative;
        overflow: hidden;
        background-color: var(--accent-a4);
        background-image: linear-gradient(var(--white-a1), var(--white-a1));

        &::after {
            content: '';
            border-radius: inherit;
            position: absolute;
            inset: 0;
            box-shadow: inset 0 0 0 1px var(--accent-a4);
            background-color: var(--accent-a1);
        }

        .progress-indicator {
            display: block;
            height: 100%;
            width: 100%;
            background-image: linear-gradient(var(--accent-a5), var(--accent-a5));
            background-color: var(--accent-track);
            transform: scaleX(calc(var(--progress-value) / var(--progress-max)));
            transform-origin: left center;
            transition: transform 120ms;
        }

        /* Indeterminate */
        &[data-state='indeterminate'] .progress-indicator {
            position: absolute;
            top: 0;
            bottom: 0;
            width: 35%;
            transform: none;
            transition: none;
            animation: progress-indeterminate 1.4s ease-in-out infinite;
        }

        /* Colors */
        &[data-color] {
            color: var(--accent-11);
        }

        /* Sizes */
        &.progress-size-1 {
            --progress-height: calc(var(--space-1) * 0.75);
        }
        &.progress-size-2 {
            --progress-height: calc(var(--space-2) * 0.75);
        }
        &.progress-size-3 {
            --progress-height: calc(var(--space-3) * 0.75);
        }
        &.progress-size-4 {
            --progress-height: calc(var(--space-4) * 0.75);
        }
        &.progress-size-5 {
            --progress-height: calc(var(--space-5) * 0.75);
        }
        &.progress-size-6 {
            --progress-height: calc(var(--space-6) * 0.75);
        }
        &.progress-size-7 {
            --progress-height: calc(var(--space-7) * 0.75);
        }
        &.progress-size-8 {
            --progress-height: calc(var(--space-8) * 0.75);
        }
        &.progress-size-9 {
            --progress-height: calc(var(--space-9) * 0.75);
        }
    }

    @keyframes progress-indeterminate {
        0% {
            left: -35%;
        }
        100% {
            left: 100%;
        }
    }
</style>
