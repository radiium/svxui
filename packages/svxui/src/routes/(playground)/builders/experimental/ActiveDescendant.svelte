<script lang="ts">
    import { Panel } from '$lib';
    import { ActiveDescendant } from '$lib/builders/experimental/shared/active-descendant.svelte';
    import Button from '$lib/components/button/components/button.svelte';
    import ControlButton from '../../controls/ControlButton.svelte';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import Playground from '../../controls/Playground.svelte';

    const items = [
        { id: 'opt-1', label: 'Apple', disabled: false },
        { id: 'opt-2', label: 'Banana', disabled: true },
        { id: 'opt-3', label: 'Cherry', disabled: false },
        { id: 'opt-4', label: 'Durian', disabled: false },
        { id: 'opt-5', label: 'Elderberry', disabled: false }
    ];

    let loop = $state(false);
    let search = $state<string | null>(null);
    let selected = $state<string | null>(null);
    let highlighted = $state<string | null>(null);
    let itemsFiltered = $derived.by(() =>
        items.filter(({ label }) => (search ? label.toLowerCase().includes(search.toLowerCase()) : true))
    );

    const ad = new ActiveDescendant({
        orientation: 'vertical',
        get highlighted() {
            return highlighted;
        },
        set highlighted(value) {
            highlighted = value;
        },
        onSelect(id) {
            selected = id;
        },
        get loop() {
            return loop;
        }
    });
</script>

<h1>ActiveDescendant</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="loop" bind:checked={loop} />
        <ControlButton onclick={() => (highlighted = items[3].id)}>highlight {items[3].id}</ControlButton>
    {/snippet}

    <label for="search">Search</label>
    <input
        id="search"
        type="text"
        placeholder="Type to filter..."
        {...ad.focus()}
        bind:value={search}
        aria-autocomplete="list"
        aria-controls="listbox"
    />

    <Panel role="listbox" variant="clear" outline>
        {#each itemsFiltered as item (item.id)}
            <Button
                {...ad.item(item)}
                highlight={ad.isActive(item.id)}
                disabled={item.disabled}
                variant="clear"
                align="start"
                fullWidth
                onclick={() => (selected = item.id)}
            >
                {item.label} ({ad.isActive(item.id)}) {#if selected === item.id}&#x2714;{/if}
            </Button>
        {/each}
    </Panel>

    <pre class="status">{JSON.stringify(
            {
                highlighted,
                highlightedFromAD: ad.highlighted,
                selected
            },
            null,
            2
        )}
        </pre>
</Playground>

<style>
    .wrapper {
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: 240px;
        font-family: sans-serif;
    }

    input {
        padding: 8px;
        border: 1px solid #ccc;
        border-radius: 4px;
        font-size: 14px;
    }

    .status {
        font-size: 12px;
        color: #666;
    }
</style>
