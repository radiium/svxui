<script lang="ts">
    import { Flex, Progress, Text } from 'svxui';
</script>

<Flex direction="column" gap="3" width="300px">
    <Flex direction="column" gap="1">
        <Text size="2" muted>Loading (50%)</Text>
        <Progress value={50} />
    </Flex>
    <Flex direction="column" gap="1">
        <Text size="2" muted>Complete</Text>
        <Progress value={100} />
    </Flex>
    <Flex direction="column" gap="1">
        <Text size="2" muted>Indeterminate</Text>
        <Progress />
    </Flex>
</Flex>
