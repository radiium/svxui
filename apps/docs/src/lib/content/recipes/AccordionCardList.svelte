<script lang="ts">
    import { slide } from 'svelte/transition';
    import { Accordion, Flex, Panel, Text } from 'svxui';
    import CaretIcon from './CaretIcon.svelte';

    const items = [
        { id: '1', label: 'Design', description: 'UI, brand identity and design systems' },
        { id: '2', label: 'Development', description: 'Frontend, backend and architecture' },
        { id: '3', label: 'Marketing', description: 'Growth, campaigns and analytics' },
        { id: '4', label: 'Research', description: 'User insights and usability testing' },
        { id: '5', label: 'QA', description: 'Testing, quality and bug tracking' },
        { id: '6', label: 'DevOps', description: 'Infrastructure, CI/CD and monitoring' }
    ];
</script>

<Accordion orientation="vertical" collapsible>
    {#snippet children(accordion)}
        <Flex justify="start" direction="column" gap="3" width="300px" {...accordion.root}>
            {#each items as { id, label, description } (id)}
                <Panel variant="clear" outline p="0" radius="full" fullWidth>
                    <!-- Item -->
                    {@const accordionItem = accordion.item(id)}

                    <Flex justify="start" direction="column" {...accordionItem.item}>
                        <!-- Trigger -->
                        <Panel
                            variant={accordionItem.expanded ? 'solid' : 'soft'}
                            p="0"
                            as="button"
                            {...accordionItem.trigger}
                        >
                            <!-- Heading -->
                            <Flex justify="between" align="center" p="4">
                                <Text weight="bold" disabled={accordionItem.disabled}>
                                    {label}
                                </Text>

                                <CaretIcon transform="rotate({accordionItem.expanded ? '90' : '0'})" />
                            </Flex>
                        </Panel>

                        <!-- Content -->
                        {#if accordionItem.expanded}
                            <div
                                {...accordionItem.content}
                                style:padding="var(--space-4)"
                                transition:slide={{ duration: 150 }}
                            >
                                <Text>{description}</Text>
                            </div>
                        {/if}
                    </Flex>
                </Panel>
            {/each}
        </Flex>
    {/snippet}
</Accordion>
