<script lang="ts">
    import { intersectionObserver, Text, Flex, Panel } from 'svxui';

    let isIntersecting = $state(false);
    let ratio = $state(0);
</script>

<Panel>
    <Flex direction="column" gap="2" width="280px" height="280px" overflowY="auto">
        <Flex
            height="280px"
            width="100%"
            align="center"
            justify="center"
            class="shrink-0"
            style="background: var(--gray-a3);"
        >
            <Text color="gray">↓ Scroll down</Text>
        </Flex>

        <Flex
            height="280px"
            width="100%"
            gap="2"
            align="center"
            justify="center"
            direction="column"
            class="shrink-0"
            style="background: {isIntersecting ? 'var(--green-a5)' : 'var(--gray-a4)'};"
            {@attach intersectionObserver({
                onIntersection: ([entry]) => {
                    isIntersecting = entry.isIntersecting;
                    ratio = Math.round(entry.intersectionRatio * 100);
                },
                observerOptions: { threshold: [0, 0.25, 0.5, 0.75, 1] }
            })}
        >
            <Text color="gray" weight="bold">{isIntersecting ? 'Visible' : 'Hidden'}</Text>
            <Text color="gray">{ratio}% visible</Text>
        </Flex>
    </Flex>
</Panel>
