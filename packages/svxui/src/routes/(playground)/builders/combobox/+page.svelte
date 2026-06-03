<script lang="ts">
    import { useCombobox } from '$lib/builders/experimental/combobox/combobox-builder.svelte';
    import Badge from '$lib/components/badge/components/badge.svelte';
    import Button from '$lib/components/button/components/button.svelte';
    import Input from '$lib/components/input/components/input.svelte';
    import Panel from '$lib/components/panel/components/panel.svelte';
    import Portal from '$lib/components/portal/components/portal.svelte';
    import Text from '$lib/components/text/components/text.svelte';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import Playground from '../../controls/Playground.svelte';

    const fruits = [
        { value: 'apple', label: 'Apple', disabled: false },
        { value: 'banana', label: 'Banana', disabled: false },
        { value: 'cherry', label: 'Cherry', disabled: false },
        { value: 'durian', label: 'Durian', disabled: true },
        { value: 'elderberry', label: 'Elderberry', disabled: false },
        { value: 'fig', label: 'Fig', disabled: false },
        { value: 'grape', label: 'Grape', disabled: false }
    ];

    let disabled = $state(false);
    let multiple = $state(false);
    let loop = $state(false);
    let allowCustomValue = $state(false);
    let sameWidth = $state(true);
    let filtered = $state([...fruits]);

    const combobox = useCombobox({
        onOpenChange() {
            filtered = [...fruits];
        },
        onInputValueChange(value) {
            if (value.trim().length > 0) {
                filtered = fruits.filter((item) =>
                    item.value.toLowerCase().includes(value.trim().toLowerCase())
                );
            } else {
                filtered = [...fruits];
            }
        },
        get disabled() {
            return disabled;
        },
        get multiple() {
            return multiple;
        },
        get loop() {
            return loop;
        },
        get allowCustomValue() {
            return allowCustomValue;
        },
        get sameWidth() {
            return sameWidth;
        }
    });
</script>

<h1>Combobox</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="disabled" bind:checked={disabled} />
        <ControlCheckbox label="multiple" bind:checked={multiple} />
        <ControlCheckbox label="loop" bind:checked={loop} />
        <ControlCheckbox label="allowCustomValue" bind:checked={allowCustomValue} />
        <ControlCheckbox label="sameWidth" bind:checked={sameWidth} />
    {/snippet}

    <Flex direction="column" gap="3">
        <div {...combobox.root}>
            <Flex as="label" direction="column" gap="1">
                Fruit
                <Flex direction="row" gap="1" style="position: relative;">
                    <Input {...combobox.input} size="3" fullWidth />
                    <Button
                        variant="soft"
                        iconOnly
                        size="1"
                        {...combobox.trigger}
                        style="position: absolute; top: 8px; right: 8px; font-size: 18px;">▾</Button
                    >
                </Flex>
            </Flex>

            {#if multiple}
                <Flex gap="1" wrap="wrap">
                    {#each combobox.value as v (v)}
                        <Badge size="1" variant="soft">
                            {v}
                            <Button
                                iconOnly
                                size="1"
                                variant="soft"
                                radius="full"
                                onclick={() => combobox.deselectItem(v)}>X</Button
                            >
                        </Badge>
                    {/each}
                </Flex>
            {/if}

            <Portal>
                {#if combobox.open}
                    <Panel variant="surface" p="2" outline {...combobox.content}>
                        <Flex direction="column" align="center">
                            {#if filtered.length === 0}
                                <Text align="center">No results</Text>
                            {:else}
                                {#each filtered as { value, label, disabled } (value)}
                                    {@const item = combobox.item(value, { disabled })}
                                    {@const selected = combobox.isSelectedItem(value)}
                                    {@const active = combobox.isActive(value)}

                                    <Button
                                        size="4"
                                        fullWidth
                                        variant={selected ? 'soft' : 'clear'}
                                        highlight={active}
                                        {disabled}
                                        {...item}
                                    >
                                        <Flex align="center" justify="between" width="100%">
                                            <span>{label}</span>
                                            {#if combobox.isSelectedItem(value)}
                                                <span>✓</span>
                                            {/if}
                                        </Flex>
                                    </Button>
                                {/each}
                            {/if}
                        </Flex>
                    </Panel>
                {/if}
            </Portal>
        </div>

        <span style="font-size: 13px; color: #666;">
            value: {JSON.stringify(combobox.value)}
        </span>
    </Flex>
</Playground>
