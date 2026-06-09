<script>
    import { Flex, KeyboardState } from '$lib/index.js';
    import { onDestroy } from 'svelte';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import Playground from '../../controls/Playground.svelte';

    const keyboard = new KeyboardState();

    let isCtrla = $derived(keyboard.has('Control+a'));
    let isMetaE = $derived(keyboard.has(['Meta', 'e']));

    let count = $state(0);
    const offMetaZ = keyboard.on(['meta', 'z'], (event) => {
        event.preventDefault();
        count++;
    });

    onDestroy(offMetaZ);
</script>

<h1>KeyboardState</h1>

<Playground>
    <Flex justify="start" direction="column" align="start">
        <ControlLabelValue label="All keys" value={keyboard.all} />
        <ControlLabelValue label="Ctrl+a" value={isCtrla} />
        <ControlLabelValue label="Meta+e" value={isMetaE} />
        <ControlLabelValue label="Meta+z pressed" value="{count} times" />
    </Flex>
</Playground>
