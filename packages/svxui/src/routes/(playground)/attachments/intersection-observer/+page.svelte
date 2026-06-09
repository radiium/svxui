<script lang="ts">
    import { intersectionObserver, Flex, Panel, Text } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlNumber from '../../controls/ControlNumber.svelte';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import Playground from '../../controls/Playground.svelte';

    let enabled = $state(true);
    let threshold = $state(0.5);
    let isIntersecting = $state(false);
    let ratio = $state(0);
    let count = $state(0);
</script>

<h1>IntersectionObserver</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="enabled" bind:checked={enabled} />
        <ControlNumber label="threshold" bind:value={threshold} min={0} max={1} step={0.1} />
        <ControlLabelValue label="isIntersecting" value={isIntersecting} />
        <ControlLabelValue label="ratio" value={ratio.toFixed(2)} />
        <ControlLabelValue label="callbacks" value={count} />
    {/snippet}

    <Flex direction="column" gap="3" align="center" style="overflow-y: auto; max-height: 300px; padding: 1rem;">
        <Text muted>Scroll down to reveal the observed element</Text>
        <div style="height: 200px"></div>
        <Panel
            variant={isIntersecting ? 'solid' : 'soft'}
            p="6"
            style="width: 100%; text-align: center; transition: background 0.2s;"
            {@attach intersectionObserver({
                enabled,
                observerOptions: { threshold },
                onIntersection(entries) {
                    const entry = entries[0];
                    if (entry) {
                        isIntersecting = entry.isIntersecting;
                        ratio = entry.intersectionRatio;
                        count++;
                    }
                }
            })}
        >
            <Text>{isIntersecting ? 'Visible' : 'Hidden'}</Text>
        </Panel>
        <div style="height: 200px"></div>
    </Flex>
</Playground>
