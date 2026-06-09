<script lang="ts">
    import { keydown, Flex, Panel, Text } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlInput from '../../controls/ControlInput.svelte';
    import Playground from '../../controls/Playground.svelte';

    let enabled: boolean = $state(true);
    let key: string = $state('Escape');
    let count: number = $state(0);
    let lastKey: string = $state('—');
</script>

<h1>Keydown</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="enabled" bind:checked={enabled} />
        <ControlInput label="key" bind:value={key} />
        <Text>count: {count}</Text>
        <Text>last key: {lastKey}</Text>
    {/snippet}

    <Panel
        variant="soft"
        p="9"
        tabindex={0}
        {@attach keydown({
            enabled,
            key,
            onKeydown(event) {
                count++;
                lastKey = event.key;
            }
        })}
    >
        <Flex align="center" justify="center">
            <Text>Focus me and press "{key}"</Text>
        </Flex>
    </Panel>
</Playground>
