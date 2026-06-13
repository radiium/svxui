<script lang="ts">
    import { SyncState, Button, Flex, Panel, Text } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import Playground from '../../controls/Playground.svelte';

    // Uncontrolled mode
    const uncontrolled = new SyncState({ default: 0 });

    // Controlled mode — external value drives the state
    let externalValue = $state(0);
    const controlled = new SyncState({
        default: 0,
        get value() {
            return externalValue;
        },
        set value(v) {
            externalValue = v;
        }
    });

    let showControlled = $state(false);
    let onChangeCount = $state(0);

    const tracked = new SyncState({
        default: 'hello',
        onChange: () => onChangeCount++
    });
</script>

<h1>SyncState</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="show controlled" bind:checked={showControlled} />
        <ControlLabelValue label="onChange calls" value={onChangeCount} />
    {/snippet}

    <Flex direction="column" gap="4" align="start">
        <Panel variant="soft" p="4" style="width: 100%">
            <Text weight="bold">Uncontrolled</Text>
            <Flex gap="2" align="center">
                <Button onclick={() => uncontrolled.current--}>−</Button>
                <Text>{uncontrolled.current}</Text>
                <Button onclick={() => uncontrolled.current++}>+</Button>
            </Flex>
        </Panel>

        {#if showControlled}
            <Panel variant="soft" p="4" style="width: 100%">
                <Text weight="bold">Controlled (external: {externalValue})</Text>
                <Flex gap="2" align="center">
                    <Button onclick={() => controlled.current--}>−</Button>
                    <Text>{controlled.current}</Text>
                    <Button onclick={() => controlled.current++}>+</Button>
                    <Button onclick={() => (externalValue = 0)}>Reset external</Button>
                </Flex>
            </Panel>
        {/if}

        <Panel variant="soft" p="4" style="width: 100%">
            <Text weight="bold">onChange tracking</Text>
            <Flex gap="2">
                <Button onclick={() => (tracked.current = 'hello')}>hello</Button>
                <Button onclick={() => (tracked.current = 'world')}>world</Button>
            </Flex>
            <Text>current: {tracked.current} — onChange: {onChangeCount}×</Text>
        </Panel>
    </Flex>
</Playground>
