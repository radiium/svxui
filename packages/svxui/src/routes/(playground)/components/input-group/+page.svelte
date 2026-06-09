<script lang="ts">
    import { Button, Flex, Input, InputGroup, InputGroupItem, Text } from '$lib/index.js';
    import Playground from '../../controls/Playground.svelte';
</script>

<h1>InputGroup</h1>

<Playground>
    <Flex direction="column" gap="5">
        <Flex direction="column" gap="2">
            <Text weight="bold">Input with label prefix</Text>
            <InputGroup>
                <InputGroupItem><Text muted>https://</Text></InputGroupItem>
                <Input placeholder="domain.com" fullWidth />
            </InputGroup>
        </Flex>

        <Flex direction="column" gap="2">
            <Text weight="bold">Input with button suffix</Text>
            <InputGroup>
                <Input placeholder="Search…" fullWidth />
                <InputGroupItem><Button size="2">Go</Button></InputGroupItem>
            </InputGroup>
        </Flex>

        <Flex direction="column" gap="2">
            <Text weight="bold">Input with both sides</Text>
            <InputGroup>
                <InputGroupItem><Text muted>$</Text></InputGroupItem>
                <Input type="number" placeholder="0.00" fullWidth align="end" />
                <InputGroupItem><Text muted>USD</Text></InputGroupItem>
            </InputGroup>
        </Flex>

        <Flex direction="column" gap="2">
            <Text weight="bold">Multiple inputs</Text>
            <InputGroup>
                <Input placeholder="First name" fullWidth />
                <Input placeholder="Last name" fullWidth />
            </InputGroup>
        </Flex>
    </Flex>
</Playground>
