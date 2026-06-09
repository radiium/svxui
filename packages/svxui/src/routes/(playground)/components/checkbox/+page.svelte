<script lang="ts">
    import { AllRadixColors, Checkbox, Flex, Panel, Text, type CheckboxProps } from '$lib/index.js';
    import { cartesianProduct, groupBy } from '../../controls/cartesian-product.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    const base: CheckboxProps = $state({
        size: '2',
        disabled: false,
        indeterminate: false
    });

    const sections = groupBy(
        cartesianProduct<CheckboxProps>({
            color: AllRadixColors,
            radius: ['none', 'small', 'medium', 'large', 'full']
        }),
        'color'
    );

    let groupValue = $state<string[]>([]);
</script>

<h1>Checkbox</h1>

<Playground>
    {#snippet controls()}
        <ControlSelect label="size" bind:value={base.size} options={['1', '2', '3']} />
        <ControlCheckbox label="disabled" bind:checked={base.disabled} />
        <ControlCheckbox label="indeterminate" bind:checked={base.indeterminate} />
    {/snippet}

    <Flex direction="column" gap="5">
        <Flex direction="column" gap="3">
            <Text weight="bold">Color × Radius matrix</Text>
            {#each sections as section, i (i)}
                <Panel variant="clear" outline>
                    <Flex wrap="wrap" gap="3">
                        {#each section as item, j (j)}
                            {@const props = { ...base, ...item }}
                            <Checkbox {...props} title={JSON.stringify(props, null, 2)} />
                        {/each}
                    </Flex>
                </Panel>
            {/each}
        </Flex>

        <Flex direction="column" gap="3">
            <Text weight="bold">Group binding — selected: [{groupValue.join(', ')}]</Text>
            <Flex gap="4">
                {#each ['apple', 'banana', 'cherry'] as fruit (fruit)}
                    <Flex gap="2" align="center">
                        <Checkbox bind:group={groupValue} value={fruit} />
                        <Text>{fruit}</Text>
                    </Flex>
                {/each}
            </Flex>
        </Flex>
    </Flex>
</Playground>
