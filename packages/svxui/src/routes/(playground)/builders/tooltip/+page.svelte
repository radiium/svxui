<script lang="ts">
    import { useTooltip } from '$lib/builders/experimental/tooltip/index.js';
    import Button from '$lib/components/button/components/button.svelte';
    import FloatingArrow from '$lib/components/floating/components/floating-arrow.svelte';
    import Panel from '$lib/components/panel/components/panel.svelte';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import type { Placement } from '@floating-ui/dom';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlNumber from '../../controls/ControlNumber.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    let placement = $state<Placement>('top');
    let disabled = $state(false);
    let forceVisible = $state(false);
    let closeOnPointerDown = $state(false);
    let closeOnEscape = $state(true);
    let openDelay = $state(0);
    let closeDelay = $state(0);
    let offset = $state(8);
    let arrow = $state(true);

    const tooltip = useTooltip({
        get placement() {
            return placement;
        },
        get offset() {
            return offset;
        },
        get disabled() {
            return disabled;
        },
        get forceVisible() {
            return forceVisible;
        },
        get closeOnPointerDown() {
            return closeOnPointerDown;
        },
        get closeOnEscape() {
            return closeOnEscape;
        },
        get openDelay() {
            return openDelay;
        },
        get closeDelay() {
            return closeDelay;
        }
    });

    const tooltipMultiple1 = useTooltip({ openDelay: 0 });
    const tooltipMultiple2 = useTooltip({ openDelay: 0 });
    const tooltipMultiple3 = useTooltip({ openDelay: 0 });
</script>

<h1>Tooltip</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="arrow" bind:checked={arrow} />
        <ControlCheckbox label="disabled" bind:checked={disabled} />
        <ControlCheckbox label="forceVisible" bind:checked={forceVisible} />
        <ControlCheckbox label="closeOnPointerDown" bind:checked={closeOnPointerDown} />
        <ControlCheckbox label="closeOnEscape" bind:checked={closeOnEscape} />
        <ControlNumber label="offset (px)" bind:value={offset} min={0} max={300} step={1} />
        <ControlNumber label="openDelay (ms)" bind:value={openDelay} min={0} max={3000} step={100} />
        <ControlNumber label="closeDelay (ms)" bind:value={closeDelay} min={0} max={2000} step={100} />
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
            <div style="position: relative; display: inline-block;">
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
                        {#if arrow}
                            <FloatingArrow {...tooltip.arrow} outline></FloatingArrow>
                        {/if}
                        Tooltip content
                    </Panel>
                {/if}
            </div>
        </Flex>

        <!-- Multiple independent tooltips -->
        <Flex direction="column" gap="2" align="center">
            <span style="font-size: 0.75rem; opacity: 0.5;">multiple independent</span>
            <Flex direction="row" gap="4" align="center">
                <div style="position: relative; display: inline-block;">
                    <Button size="3" variant="soft" {...tooltipMultiple1.trigger}>Cut</Button>
                    {#if tooltipMultiple1.isVisible}
                        <div
                            {...tooltipMultiple1.content}
                            style="
                            background: var(--color-surface-3, #222);
                            color: var(--color-text-1, #fff);
                            padding: 4px 10px;
                            border-radius: 6px;
                            font-size: 0.8rem;
                            white-space: nowrap;
                            {tooltipMultiple1.content.style}
                        "
                        >
                            ⌘X — Cut
                        </div>
                    {/if}
                </div>

                <div style="position: relative; display: inline-block;">
                    <Button size="3" variant="soft" {...tooltipMultiple2.trigger}>Copy</Button>
                    {#if tooltipMultiple2.isVisible}
                        <div
                            {...tooltipMultiple2.content}
                            style="
                            background: var(--color-surface-3, #222);
                            color: var(--color-text-1, #fff);
                            padding: 4px 10px;
                            border-radius: 6px;
                            font-size: 0.8rem;
                            white-space: nowrap;
                            {tooltipMultiple2.content.style}
                        "
                        >
                            ⌘C — Copy
                        </div>
                    {/if}
                </div>

                <div style="position: relative; display: inline-block;">
                    <Button size="3" variant="soft" {...tooltipMultiple3.trigger}>Paste</Button>
                    {#if tooltipMultiple3.isVisible}
                        <div
                            {...tooltipMultiple3.content}
                            style="
                            background: var(--color-surface-3, #222);
                            color: var(--color-text-1, #fff);
                            padding: 4px 10px;
                            border-radius: 6px;
                            font-size: 0.8rem;
                            white-space: nowrap;
                            {tooltipMultiple3.content.style}
                        "
                        >
                            ⌘V — Paste
                        </div>
                    {/if}
                </div>
            </Flex>
        </Flex>

        <!-- State -->
        <Flex direction="row" gap="4" align="center">
            <span style="font-size: 0.8rem; opacity: 0.6;">open: {tooltip.open}</span>
            <span style="font-size: 0.8rem; opacity: 0.6;">isVisible: {tooltip.isVisible}</span>
        </Flex>
    </Flex>
</Playground>
