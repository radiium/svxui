<script lang="ts">
    import { useDialog } from '$lib/builders/experimental/dialog/index.js';
    import Button from '$lib/components/button/components/button.svelte';
    import { Input, Panel, Portal, Text } from '$lib/index.js';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import { cubicOut } from 'svelte/easing';
    import { fade, scale } from 'svelte/transition';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import Playground from '../../controls/Playground.svelte';

    let closeOnOutsideClick = $state(true);
    let closeOnEscape = $state(true);
    let lockScroll = $state(true);
    let modal = $state(true);
    let disabled = $state(false);

    const dialog = useDialog({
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
        get disabled() {
            return disabled;
        }
    });

    const dialogConfirm = useDialog({ modal: true });
    const dialogForm = useDialog({ modal: true });
</script>

<h1>Dialog</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="closeOnOutsideClick" bind:checked={closeOnOutsideClick} />
        <ControlCheckbox label="closeOnEscape" bind:checked={closeOnEscape} />
        <ControlCheckbox label="lockScroll" bind:checked={lockScroll} />
        <ControlCheckbox label="modal" bind:checked={modal} />
        <ControlCheckbox label="disabled" bind:checked={disabled} />
    {/snippet}

    <Flex direction="column" gap="8" align="center">
        <!-- Basic -->
        <Flex direction="column" gap="2" align="center">
            <Text size="2" muted>basic</Text>
            <Button variant="soft" {...dialog.trigger}>Open dialog</Button>
            <Portal>
                {#if dialog.open}
                    {#if modal}
                        <div
                            {...dialog.backdrop}
                            style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 40;"
                            transition:fade={{
                                delay: 0,
                                duration: 250,
                                easing: cubicOut
                            }}
                        ></div>
                    {/if}
                    <div
                        style="
                            position: fixed;
                            inset: 0;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            z-index: 50;
                            pointer-events: none;
                        "
                        transition:scale={{
                            delay: 0,
                            duration: 250,
                            start: 0.92,
                            opacity: 0,
                            easing: cubicOut
                        }}
                    >
                        <Panel
                            variant="surface"
                            outline
                            p="4"
                            {...dialog.content}
                            style="pointer-events: auto;"
                        >
                            <Flex direction="column" gap="4" width="420px" maxWidth="90vw">
                                <Text size="4" weight="bold">Dialog title</Text>
                                <Text size="2" color="gray">
                                    This is a dialog. It can contain any interactive content. Press Escape or
                                    click outside to close.
                                </Text>
                                <Flex direction="row" gap="2" justify="end">
                                    <Button size="2" variant="outline" onclick={dialog.hide}>Close</Button>
                                    <Button size="2" variant="solid" onclick={() => dialog.hide()}>
                                        Confirm
                                    </Button>
                                </Flex>
                            </Flex>
                        </Panel>
                    </div>
                {/if}
            </Portal>
        </Flex>

        <!-- Confirmation dialog -->
        <Flex direction="column" gap="2" align="center">
            <Text size="2" muted>confirmation</Text>
            <Button variant="outline" color="tomato" {...dialogConfirm.trigger}>Delete item</Button>
            <Portal>
                {#if dialogConfirm.open}
                    <div
                        {...dialogConfirm.backdrop}
                        style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 40;"
                    ></div>
                    <div
                        style="
                            position: fixed;
                            inset: 0;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            z-index: 50;
                            pointer-events: none;
                        "
                    >
                        <Panel
                            variant="surface"
                            outline
                            p="4"
                            {...dialogConfirm.content}
                            style="pointer-events: auto;"
                        >
                            <Flex direction="column" gap="4" width="380px" maxWidth="90vw">
                                <Text size="4" weight="bold">Are you sure?</Text>
                                <Text size="2" color="gray">
                                    This action cannot be undone. The item will be permanently deleted.
                                </Text>
                                <Flex direction="row" gap="2" justify="end">
                                    <Button size="2" variant="outline" onclick={dialogConfirm.hide}
                                        >Cancel</Button
                                    >
                                    <Button
                                        size="2"
                                        variant="solid"
                                        color="tomato"
                                        onclick={() => dialogConfirm.hide()}
                                    >
                                        Delete
                                    </Button>
                                </Flex>
                            </Flex>
                        </Panel>
                    </div>
                {/if}
            </Portal>
        </Flex>

        <!-- Form dialog -->
        <Flex direction="column" gap="2" align="center">
            <Text size="2" muted>with form</Text>
            <Button variant="outline" {...dialogForm.trigger}>Edit profile</Button>
            <Portal>
                {#if dialogForm.open}
                    <div
                        {...dialogForm.backdrop}
                        style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 40;"
                    ></div>
                    <div
                        style="
                            position: fixed;
                            inset: 0;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            z-index: 50;
                            pointer-events: none;
                        "
                    >
                        <Panel
                            variant="surface"
                            outline
                            p="4"
                            {...dialogForm.content}
                            style="pointer-events: auto;"
                        >
                            <Flex direction="column" gap="4" width="420px" maxWidth="90vw">
                                <Text size="4" weight="bold">Edit profile</Text>
                                <Flex direction="column" gap="3">
                                    <Flex direction="column" gap="1">
                                        <Text as="label" size="2" for="dialog-name">Name</Text>
                                        <Input id="dialog-name" type="text" placeholder="Your name" />
                                    </Flex>
                                    <Flex direction="column" gap="1">
                                        <Text as="label" size="2" for="dialog-email">Email</Text>
                                        <Input id="dialog-email" type="email" placeholder="your@email.com" />
                                    </Flex>
                                </Flex>
                                <Flex direction="row" gap="2" justify="end">
                                    <Button size="2" variant="outline" onclick={dialogForm.hide}
                                        >Cancel</Button
                                    >
                                    <Button size="2" variant="solid" onclick={() => dialogForm.hide()}>
                                        Save
                                    </Button>
                                </Flex>
                            </Flex>
                        </Panel>
                    </div>
                {/if}
            </Portal>
        </Flex>

        <!-- State readout -->
        <Text size="2" muted>open: {dialog.open}</Text>
    </Flex>
</Playground>
