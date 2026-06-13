<script lang="ts">
    import type { KbdProps } from '$lib/components/kbd/types.js';
    import { AllRadixColors, Flex, Kbd } from '$lib/index.js';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    const base: KbdProps = $state({
        color: undefined,
        size: '3'
    });
    const allSizes: KbdProps['size'][] = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
</script>

<h1>Kbd</h1>

<Playground>
    {#snippet controls()}
        <ControlSelect label="color" bind:value={base.color} options={AllRadixColors} />
    {/snippet}

    <Flex direction="column" align="start" gap="3">
        {#each allSizes as size, i (i)}
            {@const props = { ...base, size }}
            <Kbd {...props} title={JSON.stringify(props, null, 2)}>Shift + Tab</Kbd>
        {/each}
    </Flex>
</Playground>
