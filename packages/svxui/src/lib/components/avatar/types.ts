import type { Color, Radius } from '$lib/shared.types.js';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** Size scale of the avatar. */
export type AvatarSize = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

/** Image loading state of the avatar. */
export type LoadingStatus = 'idle' | 'loading' | 'loaded' | 'error';

/**
 * Props for the `<Avatar>` component, extending native `<div>` HTML attributes.
 */
export type AvatarProps = Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'size'> & {
    /**
     * Reference to the root `<div>` element.
     */
    ref?: HTMLDivElement;
    /**
     * Reference to the inner `<img>` element.
     */
    imgRef?: HTMLImageElement;
    /**
     * Reference to the fallback `<div>` element.
     */
    fallbackRef?: HTMLDivElement;
    /**
     * Accent color applied to the fallback background and text.
     */
    color?: Color;
    /**
     * Size scale of the avatar.
     * @default '3'
     */
    size?: AvatarSize;
    /**
     * Border-radius scale of the avatar.
     */
    radius?: Radius;
    /**
     * URL of the avatar image.
     */
    src?: string;
    /**
     * Accessible description of the image, used as `alt` on the `<img>` element.
     */
    alt?: string;
    /**
     * Browser loading strategy for the image.
     * @default 'lazy'
     */
    imageLoading?: 'lazy' | 'eager';
    /**
     * Content to display when the image fails to load or while it is loading.
     * Accepts a 1–2 character string (rendered as initials) or a custom snippet.
     */
    fallback?: string | Snippet;
    /**
     * Called whenever the image loading state changes.
     */
    onLoadingStatusChange?: (status: LoadingStatus) => void;
};
