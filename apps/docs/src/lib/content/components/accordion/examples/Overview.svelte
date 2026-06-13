<script lang="ts">
    import { slide } from 'svelte/transition';
    import { Accordion, Button, Flex, Panel, Separator, Text } from 'svxui';

    const items = ['1', '2', '3', '4'];
</script>

<Panel variant="clear" outline p="0">
    <Accordion orientation="vertical">
        {#snippet children(accordion)}
            <!-- root -->
            <Flex justify="start" direction="column" {...accordion.root} width="300px">
                {#each items as value, i (value)}
                    <!-- Item -->
                    {@const accordionItem = accordion.item(value)}

                    <Flex justify="start" direction="column" {...accordionItem.item}>
                        <!-- Heading -->
                        <Flex justify="between" align="center" style="padding: var(--space-4);">
                            <Text disabled={accordionItem.disabled}>Title {value}</Text>
                            <!-- Trigger -->
                            <Button size="1" variant="soft" {...accordionItem.trigger}>
                                {accordionItem.expanded ? 'close' : 'open'}
                            </Button>
                        </Flex>

                        <!-- Content -->
                        {#if accordionItem.expanded}
                            <div
                                transition:slide={{ duration: 150 }}
                                {...accordionItem.content}
                                style="padding: var(--space-4);"
                            >
                                Content {value}
                            </div>
                        {/if}
                    </Flex>

                    {#if i < items.length - 1}
                        <Separator size="4" />
                    {/if}
                {/each}
            </Flex>
        {/snippet}
    </Accordion>
</Panel>
