import type { Align, Color, Radius } from '$lib/shared.types.js';
import type { HTMLInputAttributes } from 'svelte/elements';

/** Visual size of the input. */
export type InputSize = '1' | '2' | '3';
/** Allowed `type` attribute values for the underlying `<input>` element. */
export type InputType =
    | 'text'
    | 'number'
    | 'search'
    | 'password'
    | 'email'
    | 'tel'
    | 'url'
    | 'date'
    | 'time'
    | 'datetime-local'
    | 'month'
    | 'week';

/**
 * Extends all the standard HTML attributes of the `<div>` element.
 */
export type InputProps = Omit<HTMLInputAttributes, 'color' | 'size' | 'type' | 'children'> & {
    /**
     * Callback called on value change
     */
    onValueChange?: (newValue: HTMLInputAttributes['value']) => void;
    /**
     * Reference to the rendered DOM element.
     */
    ref?: HTMLInputElement;
    /**
     * Input color
     */
    color?: Color;
    /**
     * Input size
     */
    size?: InputSize;
    /**
     * Input radius
     */
    radius?: Radius;
    /**
     * Allowed input type
     */
    type?: InputType;
    /**
     * Text align
     */
    align?: Align;
    /**
     * Input full width
     */
    fullWidth?: boolean;
    /**
     * Native html input size
     */
    inputSize?: number;
};
