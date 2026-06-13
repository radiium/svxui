<script lang="ts">
    import { Button, Flex, Listbox, Panel } from 'svxui';

    const options = ['option1', 'option2', 'option3'];
    let value = $state(options[0]);
</script>

<Listbox bind:value>
    {#snippet children(listbox)}
        <Panel variant="clear" p="2" outline>
            <!-- root -->
            <Flex justify="start" direction="column" gap="1" width="220px" {...listbox.root}>
                {#each options as opt (opt)}
                    <!-- item -->
                    <Button {...listbox.item(opt)} variant={listbox.isSelected(opt) ? 'soft' : 'clear'} align="start">
                        {opt}
                    </Button>
                {/each}
            </Flex>
        </Panel>
    {/snippet}
</Listbox>
