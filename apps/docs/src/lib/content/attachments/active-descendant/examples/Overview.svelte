<script lang="ts">
    import { activeDescendant, Button, Flex, Panel, Text } from 'svxui';

    const fruits = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry', 'Fig'];
    let selected = $state('');
</script>

<Panel>
    <Flex direction="column" gap="3" align="center">
        <Text color="gray">Focus the list and use Arrow keys to navigate, Enter to select</Text>

        <Panel variant="soft" p="2" style="width: 220px;">
            <Flex
                direction="column"
                gap="1"
                role="listbox"
                aria-label="Fruits"
                tabindex={0}
                {@attach activeDescendant({
                    target: '[data-activedescendant-item]',
                    loop: true,
                    activateOnNavigate: false
                })}
                onkeydown={(e) => {
                    if (e.key === 'Enter') {
                        const el = document.getElementById(
                            e.currentTarget.getAttribute('aria-activedescendant') ?? ''
                        );
                        if (el) selected = el.textContent ?? '';
                    }
                }}
            >
                {#each fruits as fruit (fruit)}
                    <Button
                        variant="soft"
                        id="fruit-{fruit}"
                        role="option"
                        aria-selected="false"
                        data-activedescendant-item
                        style="padding: 6px 10px; border-radius: 4px; cursor: pointer;"
                        onclick={() => (selected = fruit)}
                    >
                        {fruit}
                    </Button>
                {/each}
            </Flex>
        </Panel>

        {#if selected}
            <Text>Selected: <strong>{selected}</strong></Text>
        {/if}
    </Flex>
</Panel>

<style>
    :global(button[aria-selected='true']) {
        background: var(--accent-9) !important;
        color: var(--accent-2) !important;
    }
</style>
