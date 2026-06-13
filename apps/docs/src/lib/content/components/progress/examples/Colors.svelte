<script lang="ts">
    import { Flex, Progress } from 'svxui';
</script>

<Flex direction="column" gap="2" width="300px">
    <Progress value={60} color="neutral" />
    <Progress value={60} color="blue" />
    <Progress value={60} color="green" />
    <Progress value={60} color="yellow" />
    <Progress value={60} color="orange" />
    <Progress value={60} color="red" />
</Flex>
