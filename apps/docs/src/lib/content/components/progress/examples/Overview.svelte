<script lang="ts">
    import { Flex, Progress } from 'svxui';
</script>

<Flex direction="column" gap="2" width="300px">
    <Progress value={30} />
    <Progress value={60} />
    <Progress value={100} />
</Flex>
