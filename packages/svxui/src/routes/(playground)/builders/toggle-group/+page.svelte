<script lang="ts">
    import { useToggleGroup } from '$lib/builders/experimental/toggle-group/toggle-group-builder.svelte';
    import Button from '$lib/components/button/components/button.svelte';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import Playground from '../../controls/Playground.svelte';

    const items = [
        { value: 'bold', label: 'B', disabled: false },
        { value: 'italic', label: 'I', disabled: false },
        { value: 'underline', label: 'U', disabled: false },
        { value: 'strikethrough', label: 'S', disabled: true }
    ];

    let disabled = $state(false);
    let multiple = $state(false);
    let loop = $state(false);

    const group = useToggleGroup({
        get type() {
            return multiple ? 'multiple' : 'single';
        },
        get disabled() {
            return disabled;
        },
        get loop() {
            return loop;
        }
    });
</script>

<h1>Toggle Group</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="disabled" bind:checked={disabled} />
        <ControlCheckbox label="multiple" bind:checked={multiple} />
        <ControlCheckbox label="loop" bind:checked={loop} />
    {/snippet}

    <Flex direction="column" align="center" gap="4">
        <Flex direction="row" gap="1" {...group.root}>
            {#each items as { value, label, disabled } (value)}
                {@const toggle = group.item(value, { disabled })}
                <Button size="3" variant={group.isPressed(value) ? 'solid' : 'outline'} iconOnly {...toggle}>
                    {label}
                </Button>
            {/each}
        </Flex>
        <span>value: {JSON.stringify(group.value)}</span>
    </Flex>
</Playground>
