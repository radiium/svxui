<script lang="ts">
    import Button from '$lib/components/button/components/button.svelte';
    import { AllRadixColors, Flex, Spinner, type SpinnerProps } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    let loading = $state(false);
    const base: SpinnerProps = $state({
        color: undefined,
        size: '3'
    });
    const allSizes: SpinnerProps['size'][] = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
</script>

<h1>Spinner</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="loading" bind:checked={loading} />
        <ControlSelect label="color" bind:value={base.color} options={AllRadixColors} />
    {/snippet}

    <Flex direction="column" justify="center" gap="3" width="100%">
        <Spinner {loading}>
            <Button
                onclick={() => {
                    loading = true;
                    setTimeout(() => {
                        loading = false;
                    }, 2000);
                }}>load</Button
            >
        </Spinner>
        {#each allSizes as size, i (i)}
            {@const props = { ...base, size }}
            <Spinner {...props} title={JSON.stringify(props, null, 2)} />
        {/each}
    </Flex>
</Playground>
