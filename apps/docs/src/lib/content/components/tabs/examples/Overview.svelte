<script lang="ts">
    import { Button, Flex, Panel, Tabs } from 'svxui';

    const tabs = [
        { id: '1', label: 'Tab 1', description: 'Tab content 1' },
        { id: '2', label: 'Tab 2', description: 'Tab content 2' },
        { id: '3', label: 'Tab 3', description: 'Tab content 3' }
    ];
</script>

<Tabs value={tabs[0].id}>
    {#snippet children(root)}
        <!-- root -->
        <Flex justify="start" direction="column" gap="3" {...root.root}>
            <!-- trigger list -->
            <Flex justify="start" gap="3" {...root.triggerlist}>
                {#each tabs as { id, label } (id)}
                    <!-- trigger -->
                    {@const trigger = root.trigger(id)}
                    <Button variant={trigger.active ? 'soft' : 'clear'} {...trigger}>
                        {label}
                    </Button>
                {/each}
            </Flex>

            {#each tabs as { id, description } (id)}
                <!-- content -->
                {@const content = root.content(id)}
                {#if content.active}
                    <Panel variant="clear" outline {...content}>{description}</Panel>
                {/if}
            {/each}
        </Flex>
    {/snippet}
</Tabs>
