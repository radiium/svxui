<script lang="ts">
    import { AllRadixColors, Flex, InputRange, Text, type Color, type Radius } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import ControlNumber from '../../controls/ControlNumber.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    let value = $state(50);
    let min = $state(0);
    let max = $state(100);
    let step = $state(1);
    let color = $state<Color | undefined>(undefined);
    let size = $state<'1' | '2' | '3'>('2');
    let radius = $state<Radius | undefined>(undefined);
    let orientation = $state<'horizontal' | 'vertical'>('horizontal');
    let fullWidth = $state(true);
    let fullHeight = $state(false);
    let disabled = $state(false);
</script>

<h1>InputRange</h1>

<Playground>
    {#snippet controls()}
        <ControlNumber label="min" bind:value={min} />
        <ControlNumber label="max" bind:value={max} />
        <ControlNumber label="step" bind:value={step} />
        <ControlSelect label="color" bind:value={color} options={AllRadixColors} />
        <ControlSelect label="size" bind:value={size} options={['1', '2', '3']} />
        <ControlSelect label="radius" bind:value={radius} options={['none', 'small', 'medium', 'large', 'full']} />
        <ControlSelect label="orientation" bind:value={orientation} options={['horizontal', 'vertical']} />
        <ControlCheckbox label="fullWidth" bind:checked={fullWidth} />
        <ControlCheckbox label="fullHeight" bind:checked={fullHeight} />
        <ControlCheckbox label="disabled" bind:checked={disabled} />
        <ControlLabelValue label="value" value={String(value)} />
    {/snippet}

    <Flex
        direction={orientation === 'vertical' ? 'row' : 'column'}
        gap="3"
        align="center"
        style={orientation === 'vertical' ? 'height: 200px;' : ''}
    >
        <InputRange
            bind:value
            {min}
            {max}
            {step}
            {color}
            {size}
            {radius}
            {orientation}
            {fullWidth}
            {fullHeight}
            {disabled}
        />
        <Text>Value: {value}</Text>
    </Flex>
</Playground>
