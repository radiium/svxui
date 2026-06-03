<script lang="ts">
    import { Panel } from '$lib';
    import { RovingFocus } from '$lib/builders/experimental/shared/roving-focus.svelte';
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

    let selected = $state<string | null>(null);
    let focused = $state<string | null>(null);
    let loop = $state(false);

    const rf = new RovingFocus({
        get focused() {
            return focused;
        },
        set focused(value) {
            focused = value;
        },
        orientation: 'vertical',
        get loop() {
            return loop;
        }
    });
</script>

<h1>RovingFocus</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="loop" bind:checked={loop} />
        <ControlButton onclick={() => (focused = items[3].id)}>focused {items[3].id}</ControlButton>
    {/snippet}

    <Panel role="listbox" variant="clear" outline>
        {#each items as item (item.id)}
            <Button
                {...rf.item(item)}
                highlight={rf.isFocused(item.id)}
                disabled={item.disabled}
                variant="clear"
                align="start"
                fullWidth
                onclick={() => (selected = item.id)}
            >
                {item.label} ({rf.isFocused(item.id)}) {#if selected === item.id}&#x2714;{/if}
            </Button>
        {/each}
    </Panel>

    <pre class="status">{JSON.stringify(
            {
                focused: rf.focused,
                selected
            },
            null,
            2
        )}
        </pre>
</Playground>

<style>
    .status {
        font-size: 12px;
        color: #666;
    }
</style>
