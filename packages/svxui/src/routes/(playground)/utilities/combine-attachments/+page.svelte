<script lang="ts">
    import { Button, clickOutside, combineAttachments, Flex, keydown, Panel, Text } from '$lib/index.js';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import Playground from '../../controls/Playground.svelte';

    let clickOutsideCount = $state(0);
    let keydownKey = $state('—');
</script>

<h1>combineAttachments</h1>

<Playground>
    {#snippet controls()}
        <ControlLabelValue label="clickOutside count" value={clickOutsideCount} />
        <ControlLabelValue label="last keydown" value={keydownKey} />
    {/snippet}

    <Flex direction="column" gap="4" align="center">
        <Text size="2" muted>Both clickOutside and keydown attached to one element</Text>

        <Panel
            variant="soft"
            outline
            p="5"
            {@attach combineAttachments(
                clickOutside({ onClickOutside: () => clickOutsideCount++ }),
                keydown({ onKeydown: (e) => (keydownKey = e.key) })
            )}
        >
            <Flex direction="column" gap="2" align="center">
                <Text>Click outside or press a key</Text>
                <Button tabindex={0} variant="outline">Focus me first</Button>
            </Flex>
        </Panel>
    </Flex>
</Playground>
