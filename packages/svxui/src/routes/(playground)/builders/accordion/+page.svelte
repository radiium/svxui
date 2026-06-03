<script lang="ts">
    import { useAccordion } from '$lib/builders/experimental/accordion/accordion-builder.svelte';
    import Button from '$lib/components/button/components/button.svelte';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import { slide } from 'svelte/transition';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import Playground from '../../controls/Playground.svelte';

    const items = [
        { id: 'opt-1', label: 'Apple', disabled: false },
        { id: 'opt-2', label: 'Banana', disabled: true },
        { id: 'opt-3', label: 'Cherry', disabled: false },
        { id: 'opt-4', label: 'Durian', disabled: false },
        { id: 'opt-5', label: 'Elderberry', disabled: false }
    ];

    let disabled = $state(false);
    let multiple = $state(false);
    let collapsible = $state(true);

    const accordion = useAccordion({
        get disabled() {
            return disabled;
        },
        get multiple() {
            return multiple;
        },
        get collapsible() {
            return collapsible;
        }
    });
</script>

<h1>Accordion</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="disabled" bind:checked={disabled} />
        <ControlCheckbox label="multiple" bind:checked={multiple} />
        <ControlCheckbox label="collapsible" bind:checked={collapsible} />
    {/snippet}

    <Flex direction="column" gap="3" {...accordion.root}>
        {#each items as { id, disabled, label } (id)}
            {@const accordionItem = accordion.item(id, { disabled })}

            <Flex direction="column" {...accordionItem.item}>
                <Button size="4" variant="outline" fullWidth {...accordionItem.trigger}>
                    {label} ({accordionItem.expanded})
                </Button>

                {#if accordionItem.expanded}
                    <div transition:slide={{ duration: 150 }} {...accordionItem.content}>
                        {label}
                    </div>
                {/if}
            </Flex>
        {/each}
    </Flex>
</Playground>
