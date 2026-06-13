<script lang="ts">
    import { Avatar, Flex, Text } from 'svxui';
</script>

<Flex gap="4" align="center">
    <!-- Two letters initials -->
    <Flex direction="column" align="center" gap="1">
        <Avatar src="https://broken" fallback="AB" />
        <Text size="1" muted>Two letters</Text>
    </Flex>

    <!-- One letter initial -->
    <Flex direction="column" align="center" gap="1">
        <Avatar src="https://broken" fallback="A" />
        <Text size="1" muted>One letter</Text>
    </Flex>

    <!-- No fallback -->
    <Flex direction="column" align="center" gap="1">
        <Avatar src="https://broken" />
        <Text size="1" muted>No fallback</Text>
    </Flex>
</Flex>
