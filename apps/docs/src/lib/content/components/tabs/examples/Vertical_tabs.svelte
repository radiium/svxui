<script lang="ts">
    import { Button, Flex, Panel, Tabs } from 'svxui';

    const tabs = [
        { id: '1', label: 'Tab 1', description: 'Tab content 1' },
        { id: '2', label: 'Tab 2', description: 'Tab content 2' },
        { id: '3', label: 'Tab 3', description: 'Tab content 3' },
        { id: '4', label: 'Tab 4', description: 'Tab content 4', disabled: true }
    ];
</script>

<Tabs value={tabs[0].id} orientation="vertical" activateOnFocus loop>
    {#snippet children(root)}
        <!-- root -->
        <Flex justify="start" gap="3" {...root.root}>
            <!-- trigger list -->
            <Flex justify="start" direction="column" gap="1" {...root.triggerlist}>
                {#each tabs as { id, label, disabled } (id)}
                    <!-- trigger -->
                    {@const trigger = root.trigger(id, { disabled })}
                    <Button variant={trigger.active ? 'soft' : 'clear'} {...trigger}>
                        {label}
                    </Button>
                {/each}
            </Flex>

            {#each tabs as { id, description, disabled } (id)}
                <!-- content -->
                {@const content = root.content(id, { disabled })}
                {#if content.active}
                    <Panel variant="clear" outline {...content} style="width: 250px">
                        {description}
                    </Panel>
                {/if}
            {/each}
        </Flex>
    {/snippet}
</Tabs>
