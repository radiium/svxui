<script lang="ts">
    import { SyncState, Button, Flex, Text, Panel } from 'svxui';

    // Uncontrolled mode — internal state
    const uncontrolled = new SyncState<number>({ default: 0 });

    // Controlled mode — external $state variable drives the value
    let externalCount = $state(0);
    const controlled = new SyncState<number>({
        default: 0,
        get value() {
            return externalCount;
        },
        set value(next) {
            externalCount = next;
        }
    });
</script>

<Flex gap="4" wrap="wrap">
    <Panel variant="surface" color="gray" outline>
        <Flex direction="column" gap="3" align="center" width="140px">
            <Text size="1" color="gray" weight="bold">Uncontrolled</Text>
            <Text size="6" weight="bold">{uncontrolled.current}</Text>
            <Flex gap="2">
                <Button variant="soft" onclick={() => uncontrolled.current--}>−</Button>
                <Button variant="soft" onclick={() => uncontrolled.current++}>+</Button>
            </Flex>
        </Flex>
    </Panel>

    <Panel variant="surface" color="gray" outline>
        <Flex direction="column" gap="3" align="center" width="140px">
            <Text size="1" color="gray" weight="bold">Controlled</Text>
            <Text size="6" weight="bold">{controlled.current}</Text>
            <Flex gap="2">
                <Button variant="soft" onclick={() => controlled.current--}>−</Button>
                <Button variant="soft" onclick={() => controlled.current++}>+</Button>
            </Flex>
            <Button size="1" variant="outline" onclick={() => (externalCount = 10)}>
                set external to 10
            </Button>
        </Flex>
    </Panel>
</Flex>
