<script lang="ts">
    import { useListbox } from '$lib/builders/listbox/index.js';
    import Button from '$lib/components/button/components/button.svelte';
    import Flex from '$lib/layouts/flex/components/flex.svelte';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import ControlLabelValue from '../../controls/ControlLabelValue.svelte';
    import ControlSelect from '../../controls/ControlSelect.svelte';
    import Playground from '../../controls/Playground.svelte';

    const fruits = [
        { value: 'apple', label: 'Apple' },
        { value: 'banana', label: 'Banana' },
        { value: 'cherry', label: 'Cherry' },
        { value: 'date', label: 'Date', disabled: true },
        { value: 'elderberry', label: 'Elderberry' },
        { value: 'fig', label: 'Fig' }
    ];

    let disabled = $state(false);
    let multiple = $state(false);
    let loop = $state(true);
    let activateOnFocus = $state(false);
    let orientation = $state<'vertical' | 'horizontal'>('vertical');

    const listbox = useListbox({
        get disabled() {
            return disabled;
        },
        get multiple() {
            return multiple;
        },
        get loop() {
            return loop;
        },
        get activateOnFocus() {
            return activateOnFocus;
        },
        get orientation() {
            return orientation;
        }
    });
</script>

<h1>Listbox</h1>

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="disabled" bind:checked={disabled} />
        <ControlCheckbox label="multiple" bind:checked={multiple} />
        <ControlCheckbox label="loop" bind:checked={loop} />
        <ControlCheckbox label="activateOnFocus" bind:checked={activateOnFocus} />
        <ControlSelect label="orientation" bind:value={orientation} options={['vertical', 'horizontal']} />
    {/snippet}

    <Flex direction="column" align="center" gap="4">
        <Flex
            direction={orientation === 'horizontal' ? 'row' : 'column'}
            gap="1"
            {...listbox.root}
            width={orientation === 'horizontal' ? undefined : '200px'}
        >
            {#each fruits as fruit (fruit.value)}
                {@const item = listbox.item(fruit.value, { disabled: fruit.disabled })}
                <Button variant={listbox.isSelected(fruit.value) ? 'solid' : 'soft'} {...item}>
                    {fruit.label}
                </Button>
            {/each}
        </Flex>

        <Flex direction="column" gap="1">
            <ControlLabelValue label="value" value={JSON.stringify(listbox.value)} />
            <ControlLabelValue label="multiple" value={listbox.multiple} />
            <ControlLabelValue label="orientation" value={listbox.orientation} />
        </Flex>

        <Flex direction="row" gap="2" wrap="wrap">
            {#each fruits as fruit (fruit.value)}
                <Button onclick={() => listbox.select(fruit.value)} disabled={disabled || fruit.disabled}>
                    select({fruit.value})
                </Button>
            {/each}
        </Flex>

        <Flex direction="row" gap="2" wrap="wrap">
            {#each fruits as fruit (fruit.value)}
                <Button onclick={() => listbox.deselect(fruit.value)} disabled={disabled || fruit.disabled}>
                    deselect({fruit.value})
                </Button>
            {/each}
        </Flex>
    </Flex>
</Playground>
