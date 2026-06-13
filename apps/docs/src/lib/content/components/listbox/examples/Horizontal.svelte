<script lang="ts">
    import { Button, Flex, Listbox, Panel } from 'svxui';

    const options = ['option1', 'option2', 'option3'];
    let value = $state([options[0]]);
</script>

<Listbox bind:value multiple loop orientation="horizontal">
    {#snippet children(listbox)}
        <Panel variant="clear" outline p="2">
            <!-- root -->
            <Flex justify="start" gap="1" {...listbox.root}>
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
