<script lang="ts">
    import { useCollapsible } from '$lib/builders/experimental/collapsible/collapsible-builder.svelte';
    import Button from '$lib/components/button/components/button.svelte';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import { slide } from 'svelte/transition';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import Playground from '../../controls/Playground.svelte';

    let disabled = $state(false);

    const collapsible = useCollapsible({
        defaultOpen: false,
        get disabled() {
            return disabled;
        }
    });
</script>

<h1>Collapsible</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="disabled" bind:checked={disabled} />
    {/snippet}

    <Flex direction="column" gap="3">
        <Button size="4" variant="outline" fullWidth disabled={collapsible.disabled} {...collapsible.trigger}
            >collapsible</Button
        >

        {#if collapsible.open}
            <div transition:slide={{ duration: 150 }} {...collapsible.content}>collapsible content</div>
        {/if}
    </Flex>
</Playground>
