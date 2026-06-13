<script lang="ts">
    import { Button, Flex, Panel, Text, useId } from '$lib/index.js';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import Playground from '../../controls/Playground.svelte';

    let ids = $state([useId(), useId(), useId()]);

    const regenerate = () => {
        ids = [useId(), useId(), useId()];
    };
</script>

<h1>useId</h1>

<Playground>
    {#snippet controls()}
        <Button onclick={regenerate} variant="outline">Regenerate</Button>
    {/snippet}

    <Flex direction="column" gap="3" align="start">
        <Text size="2" muted>Generates random URL-safe ID strings</Text>
        <Panel variant="soft" p="4">
            <Flex direction="column" gap="2">
                {#each ids as id, i (i)}
                    <ControlLabelValue label="id {i + 1}" value={id} />
                {/each}
            </Flex>
        </Panel>
    </Flex>
</Playground>
