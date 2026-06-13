<script lang="ts">
    import { fade } from 'svelte/transition';
    import type { AvatarProps, LoadingStatus } from '../types.js';

    let {
        ref = $bindable(),
        imgRef = $bindable(),
        fallbackRef = $bindable(),
        src,
        alt,
        color = undefined,
        radius = undefined,
        size = '3',
        imageLoading = 'lazy',
        fallback,
        onLoadingStatusChange,
        ...rest
    }: AvatarProps = $props();

    let cssClass = $derived([rest.class, 'avatar', `avatar-size-${size}`]);

    let loadingStatus = $derived<LoadingStatus>(src ? 'loading' : 'idle');

    function onload() {
        loadingStatus = 'loaded';
        onLoadingStatusChange?.('loaded');
    }

    function onerror() {
        loadingStatus = 'error';
        onLoadingStatusChange?.('error');
    }
</script>

<div
    {...rest}
    bind:this={ref}
    class={cssClass}
    data-color={color}
    data-radius={radius}
    data-state={loadingStatus}
>
    {#if fallback !== undefined && loadingStatus !== 'loaded'}
        <div
            bind:this={fallbackRef}
            class="avatar-fallback"
            class:one-letter={typeof fallback === 'string' && fallback.length === 1}
            class:two-letters={typeof fallback === 'string' && fallback.length === 2}
            transition:fade={{ duration: 150 }}
        >
            {#if typeof fallback === 'string'}
                {fallback}
            {:else}
                {@render fallback?.()}
            {/if}
        </div>
    {/if}
    <img
        bind:this={imgRef}
        class="avatar-img"
        class:avatar-img--visible={loadingStatus === 'loaded'}
        {src}
        {alt}
        {onload}
        {onerror}
        loading={imageLoading}
    />
</div>

<style>
    .avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        vertical-align: middle;
        user-select: none;
        position: relative;
        width: var(--avatar-size);
        height: var(--avatar-size);
        flex-shrink: 0;
        border-radius: var(--avatar-border-radius);
        letter-spacing: var(--avatar-letter-spacing);
        background-color: var(--accent-a3);

        .avatar-fallback {
            font-family: var(--default-font-family);
            font-weight: var(--font-weight-medium);
            font-style: normal;
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            line-height: 1;
            border-radius: inherit;
            text-transform: uppercase;

            &.one-letter {
                font-size: var(--avatar-fallback-one-letter-font-size);
            }
            &.two-letters {
                font-size: var(
                    --avatar-fallback-two-letters-font-size,
                    var(--avatar-fallback-one-letter-font-size)
                );
            }
        }

        .avatar-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: inherit;
            opacity: 0;
            transition: opacity 150ms ease;

            &.avatar-img--visible {
                opacity: 1;
            }
        }

        /* Colors */
        &[data-color] {
            color: var(--accent-a11);
        }

        /* Sizes */
        &.avatar-size-1 {
            --avatar-size: var(--space-5);
            --avatar-fallback-one-letter-font-size: var(--font-size-2);
            --avatar-fallback-two-letters-font-size: var(--font-size-1);
            --avatar-border-radius: max(var(--radius-2), var(--radius-full));
            --avatar-letter-spacing: var(--letter-spacing-1);
        }
        &.avatar-size-2 {
            --avatar-size: var(--space-6);
            --avatar-fallback-one-letter-font-size: var(--font-size-3);
            --avatar-fallback-two-letters-font-size: var(--font-size-2);
            --avatar-border-radius: max(var(--radius-2), var(--radius-full));
            --avatar-letter-spacing: var(--letter-spacing-2);
        }
        &.avatar-size-3 {
            --avatar-size: var(--space-7);
            --avatar-fallback-one-letter-font-size: var(--font-size-4);
            --avatar-fallback-two-letters-font-size: var(--font-size-3);
            --avatar-border-radius: max(var(--radius-3), var(--radius-full));
            --avatar-letter-spacing: var(--letter-spacing-3);
        }
        &.avatar-size-4 {
            --avatar-size: var(--space-8);
            --avatar-fallback-one-letter-font-size: var(--font-size-5);
            --avatar-fallback-two-letters-font-size: var(--font-size-4);
            --avatar-border-radius: max(var(--radius-3), var(--radius-full));
            --avatar-letter-spacing: var(--letter-spacing-4);
        }
        &.avatar-size-5 {
            --avatar-size: var(--space-9);
            --avatar-fallback-one-letter-font-size: var(--font-size-6);
            --avatar-border-radius: max(var(--radius-4), var(--radius-full));
            --avatar-letter-spacing: var(--letter-spacing-6);
        }
        &.avatar-size-6 {
            --avatar-size: 80px;
            --avatar-fallback-one-letter-font-size: var(--font-size-7);
            --avatar-border-radius: max(var(--radius-5), var(--radius-full));
            --avatar-letter-spacing: var(--letter-spacing-7);
        }
        &.avatar-size-7 {
            --avatar-size: 96px;
            --avatar-fallback-one-letter-font-size: var(--font-size-7);
            --avatar-border-radius: max(var(--radius-5), var(--radius-full));
            --avatar-letter-spacing: var(--letter-spacing-7);
        }
        &.avatar-size-8 {
            --avatar-size: 128px;
            --avatar-fallback-one-letter-font-size: var(--font-size-8);
            --avatar-border-radius: max(var(--radius-6), var(--radius-full));
            --avatar-letter-spacing: var(--letter-spacing-8);
        }
        &.avatar-size-9 {
            --avatar-size: 160px;
            --avatar-fallback-one-letter-font-size: var(--font-size-9);
            --avatar-border-radius: max(var(--radius-6), var(--radius-full));
            --avatar-letter-spacing: var(--letter-spacing-9);
        }
    }
</style>
