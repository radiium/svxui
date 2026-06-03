<script lang="ts">
    import { Button, Flex, type Orientation, activeDescendant } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    let loop = $state(false);
    let activateOnNavigate = $state(false);
    let initialIndex: 'first' | 'last' = $state('first');
    let orientation: Orientation = $state('vertical');

    const items = ['Item 1', 'Item 2', 'Item 3', 'Item 4', 'Item 5'];

    let lastActivated = $state<string | null>(null);
</script>

<h1>Active Descendant</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="loop" bind:checked={loop} />
        <ControlCheckbox label="activateOnNavigate" bind:checked={activateOnNavigate} />
        <ControlSelect label="orientation" bind:value={orientation} options={['vertical', 'horizontal']} />
        <ControlSelect label="initialIndex" bind:value={initialIndex} options={['first', 'last']} />
        {#if lastActivated}
            <span>activated: {lastActivated}</span>
        {/if}
    {/snippet}

    <Flex
        direction={orientation === 'vertical' ? 'column' : 'row'}
        wrap="wrap"
        gap="1"
        role="listbox"
        aria-label="Items"
        {@attach activeDescendant({
            target: '[data-item]',
            get loop() {
                return loop;
            },
            get activateOnNavigate() {
                return activateOnNavigate;
            },
            get initialIndex() {
                return initialIndex;
            },
            get orientation() {
                return orientation;
            }
        })}
    >
        {#each items as item, i (item)}
            {@const disabled = i === 1}

            <Button
                data-item
                variant="soft"
                {disabled}
                onclick={() => {
                    lastActivated = item;
                }}
            >
                {item}
                {#if disabled}
                    (disabled)
                {/if}
            </Button>
        {/each}
    </Flex>
</Playground>

<style>
    :global([data-item][aria-selected='true']) {
        outline: 2px solid var(--color-accent-9, blue);
        outline-offset: 2px;
    }
</style>
