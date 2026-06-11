<script lang="ts">
    import { usePopover } from '$lib/builders/experimental/popover/index.js';
    import Button from '$lib/components/button/components/button.svelte';
    import FloatingArrow from '$lib/components/floating/components/floating-arrow.svelte';
    import { Panel, Portal, rovingFocus, Separator, Text } from '$lib/index.js';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlNumber from '../../controls/ControlNumber.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    let placement = $state('bottom');
    let closeOnOutsideClick = $state(true);
    let closeOnEscape = $state(true);
    let lockScroll = $state(false);
    let modal = $state(false);
    let offset = $state(8);
    let arrow = $state(true);

    const popover = usePopover({
        get placement() {
            return placement as never;
        },
        get closeOnOutsideClick() {
            return closeOnOutsideClick;
        },
        get closeOnEscape() {
            return closeOnEscape;
        },
        get lockScroll() {
            return lockScroll;
        },
        get modal() {
            return modal;
        },
        get offset() {
            return offset;
        }
    });

    const popoverForm = usePopover({ placement: 'bottom-start', modal: true });
    const popoverMenu = usePopover({ placement: 'bottom-start', modal: true });
</script>

<h1>Popover</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="closeOnOutsideClick" bind:checked={closeOnOutsideClick} />
        <ControlCheckbox label="closeOnEscape" bind:checked={closeOnEscape} />
        <ControlCheckbox label="lockScroll" bind:checked={lockScroll} />
        <ControlCheckbox label="modal" bind:checked={modal} />
        <ControlCheckbox label="arrow" bind:checked={arrow} />
        <ControlNumber label="offset (px)" bind:value={offset} min={0} max={300} step={1} />

        <ControlSelect
            label="placement"
            bind:value={placement}
            options={['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'left', 'right']}
        />
    {/snippet}

    <Flex direction="column" gap="8" align="center">
        <!-- Basic -->
        <Flex direction="column" gap="2" align="center">
            <span style="font-size: 0.75rem; opacity: 0.5;">basic</span>
            <Button variant="soft" {...popover.trigger}>Open popover</Button>
            <Portal>
                {#if popover.open}
                    {#if modal}
                        <div
                            {...popover.overlay}
                            style="position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 40;"
                        ></div>
                    {/if}
                    <Panel
                        variant="surface"
                        outline
                        p="3"
                        {...popover.content}
                        style="z-index: 50; width: 220px; {popover.content.style}"
                    >
                        {#if arrow}
                            <FloatingArrow {...popover.arrow} outline></FloatingArrow>
                        {/if}
                        <Flex direction="column" gap="3">
                            <Text size="3" weight="bold">Popover title</Text>
                            <Text size="2" color="gray">
                                This is a popover. It can contain any interactive content.
                            </Text>
                            <Button size="2" variant="solid" onclick={() => popover.hide()}>Close</Button>
                        </Flex>
                    </Panel>
                {/if}
            </Portal>
        </Flex>

        <!-- With form content -->
        <Flex direction="column" gap="2" align="center">
            <span style="font-size: 0.75rem; opacity: 0.5;">with form</span>
            <Button variant="outline" {...popoverForm.trigger}>Edit profile</Button>
            <Portal>
                {#if popoverForm.open}
                    <Panel
                        variant="surface"
                        outline
                        p="3"
                        {...popoverForm.content}
                        style="z-index: 50; width: 260px; {popoverForm.content.style}"
                    >
                        <Flex direction="column" gap="3">
                            <Text size="3" weight="bold">Edit profile</Text>
                            <Flex direction="column" gap="1">
                                <label style="font-size: 0.8rem;" for="name">Name</label>
                                <input
                                    id="name"
                                    type="text"
                                    placeholder="Your name"
                                    style="padding: 6px 8px; border-radius: 6px; border: 1px solid var(--color-border-1, #ccc); font-size: 0.875rem; width: 100%;"
                                />
                            </Flex>
                            <Flex direction="column" gap="1">
                                <label style="font-size: 0.8rem;" for="username">Username</label>
                                <input
                                    id="username"
                                    type="text"
                                    placeholder="@username"
                                    style="padding: 6px 8px; border-radius: 6px; border: 1px solid var(--color-border-1, #ccc); font-size: 0.875rem; width: 100%;"
                                />
                            </Flex>
                            <Flex direction="row" gap="2" justify="end">
                                <Button size="2" variant="outline" onclick={() => popoverForm.hide()}
                                    >Cancel</Button
                                >
                                <Button size="2" variant="solid" onclick={() => popoverForm.hide()}
                                    >Save</Button
                                >
                            </Flex>
                        </Flex>
                    </Panel>
                {/if}
            </Portal>
        </Flex>

        <!-- With menu content -->
        <Flex direction="column" gap="2" align="center">
            <span style="font-size: 0.75rem; opacity: 0.5;">with menu</span>
            <Button variant="outline" {...popoverMenu.trigger}>Menu</Button>
            <Portal>
                {#if popoverMenu.open}
                    <Panel
                        variant="surface"
                        outline
                        p="2"
                        {...popoverMenu.content}
                        {@attach rovingFocus({ loop: true })}
                        style="z-index: 50; width: 260px; {popoverMenu.content.style}"
                    >
                        <Flex direction="column" gap="1">
                            <Button data-roving-item size="1" variant="clear" align="start" fullWidth>
                                New
                            </Button>
                            <Button data-roving-item size="1" variant="clear" align="start" fullWidth>
                                Open
                            </Button>
                            <Button data-roving-item size="1" variant="clear" align="start" fullWidth>
                                Save
                            </Button>
                            <Separator size="4" />
                            <Button
                                data-roving-item
                                size="1"
                                variant="clear"
                                align="start"
                                fullWidth
                                color="tomato"
                            >
                                Delete
                            </Button>
                        </Flex>
                    </Panel>
                {/if}
            </Portal>
        </Flex>

        <!-- State readout -->
        <span style="font-size: 0.8rem; opacity: 0.6;">open: {popover.open}</span>
    </Flex>
</Playground>
