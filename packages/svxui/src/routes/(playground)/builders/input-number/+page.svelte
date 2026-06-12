<script lang="ts">
    import { useInputNumber } from '$lib/builders/input-number/index.js';
    import Button from '$lib/components/button/components/button.svelte';
    import Panel from '$lib/components/panel/components/panel.svelte';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import ControlNumber from '../../controls/ControlNumber.svelte';
    import Playground from '../../controls/Playground.svelte';

    let disabled = $state(false);
    let min = $state<number | null>(null);
    let max = $state<number | null>(null);
    let step = $state(1);
    let decimals = $state<number | undefined>(undefined);

    const inputNumber = useInputNumber({
        defaultValue: 0,
        get disabled() {
            return disabled;
        },
        get min() {
            return min;
        },
        get max() {
            return max;
        },
        get step() {
            return step;
        },
        get decimals() {
            return decimals;
        }
    });
</script>

<h1>InputNumber</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="disabled" bind:checked={disabled} />
        <ControlNumber label="min" bind:value={min} step={1} />
        <ControlNumber label="max" bind:value={max} step={1} />
        <ControlNumber label="step" bind:value={step} min={0.001} step={0.5} />
        <ControlNumber label="decimals" bind:value={decimals} min={0} max={10} step={1} />
    {/snippet}

    <Flex direction="column" gap="6" align="center">
        <Panel variant="surface" outline p="4">
            <Flex direction="row" align="center" gap="2">
                <Button size="2" variant="soft" {...inputNumber.decrementButton}>−</Button>
                <input class="number-input" {...inputNumber.input} />
                <Button size="2" variant="soft" {...inputNumber.incrementButton}>+</Button>
            </Flex>
        </Panel>

        <Flex direction="column" gap="1">
            <ControlLabelValue label="value" value={inputNumber.value} />
            <ControlLabelValue label="formatted" value={inputNumber.formatted} />
            <ControlLabelValue label="canDecrement" value={inputNumber.canDecrement} />
            <ControlLabelValue label="canIncrement" value={inputNumber.canIncrement} />
        </Flex>

        <Flex direction="row" gap="2">
            <Button size="1" variant="outline" onclick={() => inputNumber.decrement()}>decrement()</Button>
            <Button size="1" variant="outline" onclick={() => inputNumber.increment()}>increment()</Button>
            <Button size="1" variant="outline" onclick={() => inputNumber.reset()}>reset()</Button>
        </Flex>
    </Flex>
</Playground>

<style>
    .number-input {
        width: 80px;
        text-align: center;
        padding: var(--space-1) var(--space-2);
        border: 1px solid var(--color-border, currentColor);
        border-radius: var(--radius-2, 4px);
        background: transparent;
        color: inherit;
        font-size: var(--font-size-2);
        appearance: textfield;
        -moz-appearance: textfield;

        &:focus {
            outline: 2px solid var(--color-focus-ring, currentColor);
            outline-offset: 1px;
        }

        &:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        /* Hide native spinner arrows */
        &::-webkit-outer-spin-button,
        &::-webkit-inner-spin-button {
            -webkit-appearance: none;
        }
    }
</style>
