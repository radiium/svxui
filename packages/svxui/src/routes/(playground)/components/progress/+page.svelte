<script lang="ts">
    import { AllRadixColors, Flex, Progress, type ProgressProps } from '$lib/index.js';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    const base: ProgressProps = $state({
        color: undefined,
        size: '3',
        value: 55
    });
    const allSizes: ProgressProps['size'][] = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
</script>

<h1>Progress</h1>

<Playground>
    {#snippet controls()}
        <ControlSelect label="color" bind:value={base.color} options={AllRadixColors} />
    {/snippet}

    <Flex direction="column" justify="center" gap="3" width="100%">
        <Progress />

        {#each allSizes as size, i (i)}
            {@const props = { ...base, size }}
            <Progress {...props} title={JSON.stringify(props, null, 2)} />
        {/each}
    </Flex>
</Playground>
