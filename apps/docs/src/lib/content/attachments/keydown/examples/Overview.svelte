<script lang="ts">
    import { keydown, Flex, Panel, Text } from 'svxui';

    let lastKey = $state('—');
    let count = $state(0);
</script>

<Panel>
    <Flex direction="column" gap="3" align="center">
        <Text color="gray">Focus the box and press Arrow keys, Enter, or Escape</Text>

        <Panel
            variant="soft"
            p="6"
            style="width: 240px; text-align: center; outline: none;"
            tabindex={0}
            {@attach keydown({
                key: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'],
                onKeydown: (event) => {
                    event.preventDefault();
                    lastKey = event.key;
                    count++;
                }
            })}
        >
            <Text weight="bold">{lastKey}</Text>
            <Text color="gray" size="2">{count} press{count === 1 ? '' : 'es'}</Text>
        </Panel>
    </Flex>
</Panel>
