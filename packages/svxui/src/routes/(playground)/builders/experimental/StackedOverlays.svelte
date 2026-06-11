<script lang="ts">
    import { useTooltip } from '$lib/builders/experimental/tooltip/index.js';
    import { useDialog } from '$lib/builders/experimental/dialog/index.js';
    import { usePopover } from '$lib/builders/experimental/popover/index.js';
    import { overlayStack } from '$lib/builders/experimental/shared/overlay-stack.svelte.js';
    import Button from '$lib/components/button/components/button.svelte';
    import { Panel, Portal, Text } from '$lib/index.js';
    import Flex from '$lib/layouts/flex/components/flex.svelte';

    const dialog1 = useDialog({ modal: true });
    const dialog2 = useDialog({ modal: true });
    const popoverInDialog = usePopover({ placement: 'bottom', modal: true });
    const tooltip = useTooltip({ placement: 'top' });
</script>

<Flex direction="column" gap="4">
    <Text size="3" weight="bold">Stacked overlays</Text>
    <Text size="2" color="gray">
        Escape closes only the topmost overlay. Background overlays get <code>inert</code>.
    </Text>

    <Flex direction="row" gap="3" align="center" wrap="wrap">
        <Button variant="soft" {...dialog1.trigger}>Open dialog 1</Button>
    </Flex>
    {dialog1.open}

    <!-- Stack state readout -->
    <Flex direction="column" gap="1">
        <Text size="1" color="gray">overlay stack: [{overlayStack.layers.join(', ')}]</Text>
        <Text size="1" color="gray">dialog 1 — active: {dialog1.active}, index: {dialog1.stackIndex}</Text>
        <Text size="1" color="gray">dialog 2 — active: {dialog2.active}, index: {dialog2.stackIndex}</Text>
        <Text size="1" color="gray">
            popover — active: {popoverInDialog.active}, index: {popoverInDialog.stackIndex}
        </Text>
    </Flex>
</Flex>

<Portal>
    <!-- Dialog 1 -->
    {#if dialog1.open}
        <div
            {...dialog1.backdrop}
            style="position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 40;"
        ></div>
        <div
            style="position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 50; pointer-events: none;"
        >
            <Panel
                variant="surface"
                outline
                p="4"
                {...dialog1.content}
                style="pointer-events: auto; width: 400px;"
            >
                <Flex direction="column" gap="4">
                    <Text size="4" weight="bold">Dialog 1</Text>
                    <Text size="2" color="gray">
                        Stack index: {dialog1.stackIndex}. Open a second dialog or a popover on top. Press
                        Escape — only the top overlay closes.
                    </Text>
                    <Flex direction="row" gap="2" wrap="wrap">
                        <Button size="2" variant="soft" {...dialog2.trigger}>Open dialog 2</Button>
                        <Button size="2" variant="outline" {...popoverInDialog.trigger}>Open popover</Button>
                        <Button size="2" variant="outline" onclick={dialog1.hide}>Close</Button>
                    </Flex>

                    <!-- Popover anchored inside dialog 1 -->
                    {#if popoverInDialog.open}
                        <Panel
                            variant="surface"
                            outline
                            p="3"
                            {...popoverInDialog.content}
                            style="position: absolute; z-index: 60; width: 220px; {popoverInDialog.content
                                .style}"
                        >
                            <Flex direction="column" gap="2">
                                <Text size="2" weight="bold">Popover on top</Text>
                                <Text size="1" color="gray"
                                    >Stack index: {popoverInDialog.stackIndex}. Escape closes this first.</Text
                                >
                                <Button size="1" variant="outline" onclick={() => popoverInDialog.hide()}
                                    >Close popover</Button
                                >
                            </Flex>
                        </Panel>
                    {/if}
                </Flex>
            </Panel>
        </div>
    {/if}

    <!-- Dialog 2 (stacked on top of dialog 1) -->
    {#if dialog2.open}
        <div
            {...dialog2.backdrop}
            style="position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 60;"
        ></div>
        <div
            style="position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 70; pointer-events: none;"
        >
            <Panel
                variant="surface"
                outline
                p="4"
                {...dialog2.content}
                style="pointer-events: auto; width: 360px;"
            >
                <Flex direction="column" gap="4">
                    <Text size="4" weight="bold">Dialog 2</Text>
                    <Text size="2" color="gray">
                        Stack index: {dialog2.stackIndex}. Dialog 1 is now <code>inert</code> behind this one. Press
                        Escape to close this dialog first.
                    </Text>

                    <Flex direction="row" gap="2" justify="end">
                        <Button size="2" variant="outline" onclick={dialog2.hide}>Close</Button>
                    </Flex>
                    <Button size="3" variant="outline" {...tooltip.trigger}>Hover me</Button>
                    {#if tooltip.isVisible}
                        <Panel
                            outline
                            variant="solid"
                            {...tooltip.content}
                            style="
                            position: absolute;
                            white-space: nowrap;
                            pointer-events: auto;
                            z-index: 1;
                            {tooltip.content.style}
                        "
                        >
                            Tooltip content
                        </Panel>
                    {/if}
                </Flex>
            </Panel>
        </div>
    {/if}
</Portal>
