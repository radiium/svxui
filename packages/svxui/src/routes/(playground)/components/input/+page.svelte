<script lang="ts">
    import { AllRadixColors, Input, type InputProps } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlInput from '../../controls/ControlInput.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    const props: InputProps = $state({
        value: '',
        type: 'text',
        color: undefined,
        size: '2',
        radius: undefined,
        align: 'start',
        fullWidth: false,
        disabled: false,
        required: false,
        readonly: false,
        placeholder: 'Placeholder…'
    });

    let json = $derived(JSON.stringify({ props }, null, 2));
</script>

<h1>Input</h1>

<Playground>
    {#snippet controls()}
        <ControlSelect label="type" bind:value={props.type} options={['text', 'number', 'search', 'password', 'email', 'tel', 'url', 'date', 'time']} />
        <ControlSelect label="color" bind:value={props.color} options={AllRadixColors} />
        <ControlSelect label="size" bind:value={props.size} options={['1', '2', '3']} />
        <ControlSelect label="radius" bind:value={props.radius} options={['none', 'small', 'medium', 'large', 'full']} />
        <ControlSelect label="align" bind:value={props.align} options={['start', 'center', 'end']} />
        <ControlInput label="placeholder" bind:value={props.placeholder} />
        <ControlCheckbox label="disabled" bind:checked={props.disabled} />
        <ControlCheckbox label="required" bind:checked={props.required} />
        <ControlCheckbox label="readonly" bind:checked={props.readonly} />
        <ControlCheckbox label="fullWidth" bind:checked={props.fullWidth} />
    {/snippet}

    <Input {...props} bind:value={props.value} />
</Playground>

<div><pre>{json}</pre></div>
