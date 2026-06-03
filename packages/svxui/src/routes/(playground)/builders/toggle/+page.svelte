<script lang="ts">
    import { useToggle } from '$lib/builders/experimental/toggle/toggle-builder.svelte';
    import Button from '$lib/components/button/components/button.svelte';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import Playground from '../../controls/Playground.svelte';

    let disabled = $state(false);

    const toggle = useToggle({
        defaultPressed: false,
        get disabled() {
            return disabled;
        }
    });
</script>

<h1>Toggle</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="disabled" bind:checked={disabled} />
    {/snippet}

    <Flex direction="column" gap="3" align="center">
        <Button size="3" variant={toggle.pressed ? 'solid' : 'outline'} iconOnly {...toggle.root}>
            {toggle.pressed ? 'On' : 'Off'}
        </Button>
        <span>pressed: {toggle.pressed}</span>
    </Flex>
</Playground>
