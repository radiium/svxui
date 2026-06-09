<script lang="ts">
    import { resizeObserver, Flex, Panel, Text } from 'svxui';

    let width = $state(0);
    let height = $state(0);
    let count = $state(0);
</script>

<Panel>
    <Flex direction="column" gap="3" align="center">
        <Text color="gray">Resize the panel below by dragging its corner</Text>

        <Panel
            variant="soft"
            p="4"
            style="width: 240px; min-height: 120px; resize: both; overflow: auto;"
            {@attach resizeObserver({
                onResize: ([entry]) => {
                    width = Math.round(entry.contentRect.width);
                    height = Math.round(entry.contentRect.height);
                    count++;
                }
            })}
        >
            <Flex direction="column" gap="1" align="center" justify="center" style="height: 100%;">
                <Text weight="bold">{width} × {height}</Text>
                <Text color="gray" size="2">{count} resize{count === 1 ? '' : 's'}</Text>
            </Flex>
        </Panel>
    </Flex>
</Panel>
