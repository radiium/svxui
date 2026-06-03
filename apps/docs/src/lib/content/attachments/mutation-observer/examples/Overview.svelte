<script lang="ts">
    import { mutationObserver, Button, Flex, Text, Panel } from 'svxui';

    let items = $state(['Item 1', 'Item 2', 'Item 3']);
    let mutationCount = $state(0);
    let lastMutation = $state<string | null>(null);

    function addItem() {
        items = [...items, `Item ${items.length + 1}`];
    }

    function removeItem() {
        if (items.length > 0) items = items.slice(0, -1);
    }
</script>

<Flex direction="column" gap="3" width="280px">
    <Flex gap="2">
        <Button variant="soft" onclick={addItem}>Add item</Button>
        <Button variant="soft" onclick={removeItem} disabled={items.length === 0}>Remove item</Button>
    </Flex>

    <Panel variant="surface" color="gray" outline>
        <Flex
            direction="column"
            gap="1"
            minHeight="80px"
            {@attach mutationObserver({
                onMutation: (mutations) => {
                    mutationCount++;
                    const [m] = mutations;
                    if (m.addedNodes.length) {
                        lastMutation = `+${m.addedNodes.length} node`;
                    } else if (m.removedNodes.length) {
                        lastMutation = `-${m.removedNodes.length} node`;
                    }
                }
            })}
        >
            {#each items as item (item)}
                <Text size="2">{item}</Text>
            {/each}
        </Flex>
    </Panel>

    <Text color="gray">
        Mutations detected: <strong>{mutationCount}</strong>
        {#if lastMutation}
            — {lastMutation}
        {/if}
    </Text>
</Flex>
