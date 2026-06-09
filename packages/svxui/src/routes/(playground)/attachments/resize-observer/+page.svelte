<script lang="ts">
    import { resizeObserver, Flex, Panel, Text } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    type BoxOption = 'content-box' | 'border-box' | 'device-pixel-content-box';
    const boxOptions: BoxOption[] = ['content-box', 'border-box', 'device-pixel-content-box'];

    let enabled: boolean = $state(true);
    let box: BoxOption = $state('content-box');
    let width: number = $state(0);
    let height: number = $state(0);
    let count: number = $state(0);
</script>

<h1>ResizeObserver</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="enabled" bind:checked={enabled} />
        <ControlSelect label="box" bind:value={box} options={boxOptions} />
        <Text>width: {width}px</Text>
        <Text>height: {height}px</Text>
        <Text>count: {count}</Text>
    {/snippet}

    <Panel
        variant="soft"
        p="6"
        style="resize: both; overflow: auto; min-width: 200px; min-height: 120px;"
        {@attach resizeObserver({
            enabled,
            observerOptions: { box },
            onResize(entries) {
                const rect = entries[0]?.contentRect;
                if (rect) {
                    width = Math.round(rect.width);
                    height = Math.round(rect.height);
                }
                count++;
            }
        })}
    >
        <Flex align="center" justify="center" style="height: 100%">
            <Text>Resize me</Text>
        </Flex>
    </Panel>
</Playground>
