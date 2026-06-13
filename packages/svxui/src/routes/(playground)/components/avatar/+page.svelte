<script lang="ts">
    import { AllRadixColors, Avatar, Flex, Radiuses, type AvatarProps } from '$lib/index.js';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    const base: AvatarProps = $state({
        color: undefined,
        size: '3',
        radius: undefined,
        src: 'https://i.pravatar.cc/300',
        alt: 'Avatar',
        fallback: 'AB'
    });

    const allSizes: AvatarProps['size'][] = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
</script>

<h1>Avatar</h1>

<Playground>
    {#snippet controls()}
        <ControlSelect label="color" bind:value={base.color} options={AllRadixColors} />
        <ControlSelect label="radius" bind:value={base.radius} options={Radiuses} />
    {/snippet}

    <Flex direction="column" gap="6">
        <!-- With image -->
        <Flex align="center" gap="3" wrap="wrap">
            {#each allSizes as size (size)}
                {@const props = { ...base, size }}
                <Avatar {...props} title={JSON.stringify(props, null, 2)} />
            {/each}
        </Flex>

        <!-- Fallback two letters -->
        <Flex align="center" gap="3" wrap="wrap">
            {#each allSizes as size (size)}
                {@const props = { ...base, src: 'https://broken', size }}
                <Avatar {...props} title={JSON.stringify(props, null, 2)} />
            {/each}
        </Flex>

        <!-- Fallback one letter -->
        <Flex align="center" gap="3" wrap="wrap">
            {#each allSizes as size (size)}
                {@const props = { ...base, src: 'https://broken', fallback: 'A', size }}
                <Avatar {...props} title={JSON.stringify(props, null, 2)} />
            {/each}
        </Flex>
    </Flex>
</Playground>
