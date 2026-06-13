import { longPress } from '$lib/attachments/long-press';
import { isNil } from '$lib/internals/is';
import { SyncState } from '$lib/utilities/sync-state';
import type { SyncStateOptions } from '$lib/utilities/sync-state/types.js';
import { Anatomy } from '$lib/internals/anatomy.svelte.js';
import { combineAttachments } from '$lib/utilities/combine-attachments/index.js';
import type { InputNumberOptions, InputNumberReturn } from './types';

export function useInputNumber(opts: InputNumberOptions = {}): InputNumberReturn {
    const anatomy = new Anatomy('input-number', ['input', 'decrement', 'increment']);
    const inputPart = anatomy.parts.input();
    const decrementPart = anatomy.parts.decrement();
    const incrementPart = anatomy.parts.increment();

    const syncOpts: SyncStateOptions<number | undefined | null> = {
        default: opts.defaultValue,
        onChange: opts.onValueChange
    };
    if ('value' in opts) {
        Object.defineProperty(syncOpts, 'value', {
            get: () => opts.value,
            set: (next: number | undefined | null) => (opts.value = next),
            enumerable: true
        });
    }
    const valueState = new SyncState<number | undefined | null>(syncOpts);

    const disabled = $derived(opts.disabled ?? false);
    const min = $derived(opts.min);
    const max = $derived(opts.max);
    const step = $derived(opts.step ?? 1);
    const decimals = $derived(opts.decimals);
    let intervalId: ReturnType<typeof setInterval> | undefined = $state(undefined);

    $effect(() => {
        return () => clearIntervalId();
    });

    const canDecrement = $derived(
        !disabled && (isNil(min) || isNil(valueState.current) ? true : valueState.current > min)
    );
    const canIncrement = $derived(
        !disabled && (isNil(max) || isNil(valueState.current) ? true : valueState.current < max)
    );

    function set(v: number): void {
        const clamped = clamp(round(v));
        if (clamped !== valueState.current) {
            valueState.current = clamped;
        }
    }

    function clamp(v: number): number {
        if (!isNil(min)) v = Math.max(min, v);
        if (!isNil(max)) v = Math.min(max, v);
        return v;
    }

    function round(v: number): number {
        if (isNil(decimals)) return v;
        const factor = Math.pow(10, decimals);
        return Math.round(v * factor) / factor;
    }

    function decrement(): void {
        if (!canDecrement) return;
        set((valueState.current ?? 0) - step);
    }

    function increment(): void {
        if (!canIncrement) return;
        set((valueState.current ?? 0) + step);
    }

    function reset(to?: number): void {
        set(to ?? opts.defaultValue ?? 0);
    }

    function clearIntervalId(): void {
        clearInterval(intervalId);
        intervalId = undefined;
    }

    function decrementLongPress(): void {
        clearIntervalId();
        intervalId = setInterval(() => decrement(), 100);
    }

    function incrementLongPress(): void {
        clearIntervalId();
        intervalId = setInterval(() => increment(), 100);
    }

    const decrementAttachments = combineAttachments(
        decrementPart.attachRef,
        longPress({
            onLongPressStart: decrementLongPress,
            onLongPressEnd: clearIntervalId
        })
    );
    const incrementAttachments = combineAttachments(
        incrementPart.attachRef,
        longPress({
            onLongPressStart: incrementLongPress,
            onLongPressEnd: clearIntervalId
        })
    );

    return {
        get value(): number | undefined | null {
            return valueState.current;
        },
        set value(next: number | undefined | null) {
            valueState.current = next;
        },
        get min(): number | null | undefined {
            return min;
        },
        get max(): number | null | undefined {
            return max;
        },
        get step(): number {
            return step;
        },
        get decimals(): number | undefined {
            return decimals;
        },
        get canDecrement(): boolean {
            return canDecrement;
        },
        get canIncrement(): boolean {
            return canIncrement;
        },
        get formatted(): string {
            if (isNil(valueState.current)) return '';
            if (isNil(decimals)) return String(valueState.current);
            return valueState.current.toFixed(decimals);
        },

        decrement,
        increment,
        reset,

        get input() {
            return {
                [inputPart.dataAttr]: '',
                [inputPart.attachKey]: inputPart.attachRef,
                type: 'number' as const,
                value: valueState.current,
                min: isNil(min) ? undefined : min,
                max: isNil(max) ? undefined : max,
                step: isNil(step) ? undefined : step,
                onchange: (event: Event): void => {
                    const el = event.target as HTMLInputElement;
                    if (el.value === '') {
                        valueState.current = null;
                        return;
                    }
                    const parsed = parseFloat(el.value);
                    if (!isNaN(parsed)) {
                        set(parsed);
                    }
                }
            } as const;
        },

        get decrementButton() {
            return {
                [decrementPart.dataAttr]: '',
                [decrementPart.attachKey]: decrementAttachments,
                type: 'button' as const,
                disabled: !canDecrement,
                onclick: () => decrement()
            } as const;
        },

        get incrementButton() {
            return {
                [incrementPart.dataAttr]: '',
                [incrementPart.attachKey]: incrementAttachments,
                type: 'button' as const,
                disabled: !canIncrement,
                onclick: () => increment()
            } as const;
        }
    };
}
