<script lang="ts">
    import { AllRadixColors, Textarea, type TextareaProps } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlInput from '../../controls/ControlInput.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    const props: TextareaProps = $state({
        value: '',
        color: undefined,
        size: '2',
        radius: undefined,
        fullWidth: false,
        resizable: true,
        disabled: false,
        required: false,
        readonly: false,
        placeholder: 'Placeholder…'
    });

    let json = $derived(JSON.stringify({ props }, null, 2));
</script>

<h1>Textarea</h1>

<Playground>
    {#snippet controls()}
        <ControlSelect label="color" bind:value={props.color} options={AllRadixColors} />
        <ControlSelect label="size" bind:value={props.size} options={['1', '2', '3']} />
        <ControlSelect label="radius" bind:value={props.radius} options={['none', 'small', 'medium', 'large', 'full']} />
        <ControlInput label="placeholder" bind:value={props.placeholder} />
        <ControlCheckbox label="resizable" bind:checked={props.resizable} />
        <ControlCheckbox label="disabled" bind:checked={props.disabled} />
        <ControlCheckbox label="required" bind:checked={props.required} />
        <ControlCheckbox label="readonly" bind:checked={props.readonly} />
        <ControlCheckbox label="fullWidth" bind:checked={props.fullWidth} />
    {/snippet}

    <Textarea {...props} bind:value={props.value} />
</Playground>

<div><pre>{json}</pre></div>
