<script lang="ts">
    import { Button, Flex, Spinner, Text } from 'svxui';

    let loading = $state(true);
</script>

<Flex direction="column" gap="4" align="start">
    <Button size="2" variant="outline" onclick={() => (loading = !loading)}>
        Toggle loading
    </Button>

    <Flex gap="3" align="center">
        <Spinner {loading}>
            {#snippet children()}
                <Text size="2">Content loaded</Text>
            {/snippet}
        </Spinner>
        <Text size="2" muted>{loading ? 'Loading...' : 'Done'}</Text>
    </Flex>
</Flex>
