<script lang="ts">
    import { Clipboard, Button, Flex, Panel, Text } from '$lib/index.js';
    import ControlInput from '../../controls/ControlInput.svelte';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import ControlNumber from '../../controls/ControlNumber.svelte';
    import Playground from '../../controls/Playground.svelte';

    let copyingDuration = $state(2000);
    const clipboard = $derived(new Clipboard({ copyingDuration }));

    let text = $state('Hello from svxui!');
    let readResult = $state('');
</script>

<h1>Clipboard</h1>

<Playground>
    {#snippet controls()}
        <ControlNumber label="copyingDuration (ms)" bind:value={copyingDuration} min={500} max={5000} step={500} />
        <ControlLabelValue label="isAvailable" value={clipboard.isAvailable} />
        <ControlLabelValue label="isCopying" value={clipboard.isCopying} />
        <ControlLabelValue label="error" value={clipboard.error ?? '—'} />
    {/snippet}

    <Flex direction="column" gap="3" align="start">
        <ControlInput label="Text to copy" bind:value={text} />

        <Flex gap="2">
            <Button onclick={() => clipboard.copy(text)} disabled={clipboard.isCopying}>
                {clipboard.isCopying ? 'Copied!' : 'Copy'}
            </Button>
            <Button
                onclick={async () => {
                    const result = await clipboard.read();
                    readResult = result ?? '(empty)';
                }}
            >
                Read
            </Button>
            <Button onclick={() => clipboard.clearError()} disabled={!clipboard.error}>
                Clear error
            </Button>
        </Flex>

        {#if readResult}
            <Panel variant="soft" p="3">
                <Text>Read: {readResult}</Text>
            </Panel>
        {/if}
    </Flex>
</Playground>
