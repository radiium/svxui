<script lang="ts">
    import { useTabs } from '$lib/builders/experimental/tabs/index.js';
    import Button from '$lib/components/button/components/button.svelte';
    import Panel from '$lib/components/panel/components/panel.svelte';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import Playground from '../../controls/Playground.svelte';

    const items = [
        { value: 'profile', label: 'Profile', disabled: false },
        { value: 'settings', label: 'Settings', disabled: false },
        { value: 'billing', label: 'Billing', disabled: true },
        { value: 'notifications', label: 'Notifications', disabled: false }
    ];

    let disabled = $state(false);
    let loop = $state(false);
    let activateOnFocus = $state(true);

    const tabs = useTabs({
        defaultValue: 'profile',
        orientation: 'horizontal',
        get disabled() {
            return disabled;
        },
        get loop() {
            return loop;
        },
        get activateOnFocus() {
            return activateOnFocus;
        }
    });
</script>

<h1>Tabs</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="disabled" bind:checked={disabled} />
        <ControlCheckbox label="loop" bind:checked={loop} />
        <ControlCheckbox label="activateOnFocus" bind:checked={activateOnFocus} />
    {/snippet}

    <Panel variant="solid" p="2" radius="large">
        <Flex direction="column" gap="4" {...tabs.root}>
            <Panel variant="surface" p="1">
                <Flex direction="row" gap="1" {...tabs.triggerlist}>
                    {#each items as { value, label, disabled } (value)}
                        {@const trigger = tabs.trigger(value, { disabled })}
                        <Button
                            size="2"
                            radius="medium"
                            variant={tabs.isActive(value) ? 'soft' : 'clear'}
                            {...trigger}
                        >
                            {label}
                        </Button>
                    {/each}
                </Flex>
            </Panel>

            {#each items as { value, label } (value)}
                {#if tabs.isActive(value)}
                    {@const content = tabs.content(value, { disabled })}
                    <div {...content}>{label} content</div>
                {/if}
            {/each}
        </Flex>
    </Panel>
</Playground>
