<script lang="ts">
    import { AllRadixColors, Flex, Separator, Text, type SeparatorProps, type SeparatorSize } from '$lib/index.js';
    import { cartesianProduct, groupBy } from '../../controls/cartesian-product.js';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    const base: SeparatorProps = $state({
        size: '4',
        orientation: 'horizontal'
    });

    const sections = groupBy(
        cartesianProduct<SeparatorProps>({
            color: AllRadixColors,
            size: ['1', '2', '3', '4']
        }),
        'color'
    );
</script>

<h1>Separator</h1>

<Playground>
    {#snippet controls()}
        <ControlSelect label="size" bind:value={base.size} options={['1', '2', '3', '4']} />
        <ControlSelect label="orientation" bind:value={base.orientation} options={['horizontal', 'vertical']} />
    {/snippet}

    <Flex direction="column" gap="5">
        <Flex direction="column" gap="3">
            <Text weight="bold">Horizontal</Text>
            {#each sections as section, i (i)}
                <Flex direction="column" gap="1">
                    {#each section as item, j (j)}
                        {@const props = { ...item, orientation: 'horizontal' as const }}
                        <Separator {...props} />
                    {/each}
                </Flex>
            {/each}
        </Flex>

        <Flex direction="column" gap="3">
            <Text weight="bold">Vertical</Text>
            <Flex gap="3" style="height: 60px;">
                {#each ['1', '2', '3', '4'] as size (size)}
                    <Separator orientation="vertical" size={size as SeparatorSize} />
                {/each}
            </Flex>
        </Flex>

        <Flex direction="column" gap="3">
            <Text weight="bold">In context</Text>
            <Flex align="center" gap="3">
                <Text>Home</Text>
                <Separator orientation="vertical" size="2" />
                <Text>About</Text>
                <Separator orientation="vertical" size="2" />
                <Text>Contact</Text>
            </Flex>
        </Flex>
    </Flex>
</Playground>
