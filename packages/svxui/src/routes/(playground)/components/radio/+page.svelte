<script lang="ts">
    import { AllRadixColors, Flex, Panel, Radio, Text, type RadioProps } from '$lib/index.js';
    import { cartesianProduct, groupBy } from '../../controls/cartesian-product.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    const base: RadioProps = $state({
        size: '2',
        disabled: false
    });

    const sections = groupBy(
        cartesianProduct<RadioProps>({
            color: AllRadixColors
        }),
        'color'
    );

    let groupValue = $state<string>('');
</script>

<h1>Radio</h1>

<Playground>
    {#snippet controls()}
        <ControlSelect label="size" bind:value={base.size} options={['1', '2', '3']} />
        <ControlCheckbox label="disabled" bind:checked={base.disabled} />
    {/snippet}

    <Flex direction="column" gap="5">
        <Flex direction="column" gap="3">
            <Text weight="bold">Color matrix</Text>
            {#each sections as section, i (i)}
                <Panel variant="clear" outline>
                    <Flex wrap="wrap" gap="3">
                        {#each section as item, j (j)}
                            {@const props = { ...base, ...item }}
                            <Radio {...props} title={JSON.stringify(props, null, 2)} />
                        {/each}
                    </Flex>
                </Panel>
            {/each}
        </Flex>

        <Flex direction="column" gap="3">
            <Text weight="bold">Group binding — selected: {groupValue || '(none)'}</Text>
            <Flex gap="4">
                {#each ['option-a', 'option-b', 'option-c'] as opt (opt)}
                    <Flex gap="2" align="center">
                        <Radio bind:group={groupValue} value={opt} name="demo" />
                        <Text>{opt}</Text>
                    </Flex>
                {/each}
            </Flex>
        </Flex>
    </Flex>
</Playground>
