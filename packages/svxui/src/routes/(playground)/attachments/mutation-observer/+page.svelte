<script lang="ts">
    import { mutationObserver, Button, Flex, Panel, Text } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import Playground from '../../controls/Playground.svelte';

    let enabled = $state(true);
    let items = $state<string[]>([]);
    let mutationCount = $state(0);
    let lastMutation = $state('—');

    let id = 0;
    function addItem() {
        items = [...items, `item-${++id}`];
    }
    function removeItem() {
        items = items.slice(0, -1);
    }
</script>

<h1>MutationObserver</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="enabled" bind:checked={enabled} />
        <ControlLabelValue label="mutations" value={mutationCount} />
        <ControlLabelValue label="last" value={lastMutation} />
    {/snippet}

    <Flex direction="column" gap="3">
        <Flex gap="2">
            <Button onclick={addItem}>Add item</Button>
            <Button onclick={removeItem} disabled={items.length === 0}>Remove item</Button>
        </Flex>

        <Panel
            variant="soft"
            p="4"
            style="min-height: 80px;"
            {@attach mutationObserver({
                enabled,
                observerOptions: { childList: true, subtree: true },
                onMutation(mutations) {
                    mutationCount += mutations.length;
                    const m = mutations[0];
                    if (m) {
                        lastMutation = m.addedNodes.length
                            ? `+${m.addedNodes.length} node(s)`
                            : `-${m.removedNodes.length} node(s)`;
                    }
                }
            })}
        >
            <Flex wrap="wrap" gap="2">
                {#each items as item (item)}
                    <Panel variant="solid" p="2"><Text>{item}</Text></Panel>
                {/each}
                {#if items.length === 0}
                    <Text muted>No items</Text>
                {/if}
            </Flex>
        </Panel>
    </Flex>
</Playground>
