import type { Align, Color, Radius } from '$lib/shared.types.js';
import type { InputGroupProps } from '../input-group/types.js';

/** Visual style variant of the number input. */
export type InputNumberVariant = 'solid' | 'soft' | 'outline' | 'clear';
/** Visual size of the number input. */
export type InputNumberSize = '1' | '2' | '3';

/**
 * Extends all the standard HTML attributes of the `<div>` element.
 */
export type InputNumberProps = Omit<InputGroupProps, 'ref' | 'children'> & {
    /**
     * Reference to the rendered DOM element.
     */
    ref?: HTMLDivElement;
    /**
     * Input value
     */
    value?: number | undefined | null;
    /**
     * Callback called on value change
     */
    onValueChange?: (newValue: number | undefined | null) => void;
    /**
     * Increment step
     */
    step?: number | undefined | null;
    /**
     * Min value
     */
    min?: number | undefined | null;
    /**
     * Max value
     */
    max?: number | undefined | null;
    /**
     * Decimal places for rounding and display. Omit to disable.
     */
    decimals?: number | undefined;
    /**
     * InputNumber color
     */
    color?: Color;
    /**
     * InputNumber size
     */
    size?: InputNumberSize;
    /**
     * InputNumber radius
     */
    radius?: Radius;
    /**
     * InputNumber variant
     */
    variant?: InputNumberVariant;
    /**
     * Text align
     */
    align?: Align;
    /**
     * InputNumber full width
     */
    fullWidth?: boolean;
    /**
     * Disabled state
     */
    disabled?: boolean;
    /**
     * Required state
     */
    required?: boolean;
    /**
     * readonly
     */
    readonly?: boolean;
};
