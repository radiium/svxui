<script lang="ts">
    import { useDropdownMenu } from '$lib/builders/experimental/dropdown-menu/dropdown-menu-builder.svelte.js';
    import Separator from '$lib/components/separator/components/separator.svelte';
    import { Button, Flex, Panel, Portal, Text } from '$lib/index.js';
    import ControlCheckbox from '../../controls/ControlCheckbox.svelte';
    import Playground from '../../controls/Playground.svelte';

    // ---- Controls ----
    let loop = $state(true);
    let closeOnSelect = $state(true);
    let closeOnEscape = $state(true);
    let closeOnOutsideClick = $state(true);

    // ---- Checkbox item states ----
    let bold = $state(false);
    let italic = $state(false);
    let underline = $state(false);

    // ---- Radio group state ----
    let alignment = $state('left');

    // ---- Last action log ----
    let lastAction = $state('—');

    const menu = useDropdownMenu({
        get loop() {
            return loop;
        },
        get closeOnSelect() {
            return closeOnSelect;
        },
        get closeOnEscape() {
            return closeOnEscape;
        },
        get closeOnOutsideClick() {
            return closeOnOutsideClick;
        },
        onOpenChange(open) {
            lastAction = `menu ${open ? 'opened' : 'closed'}`;
        }
    });

    const alignments = ['left', 'center', 'right', 'justify'] as const;

    let subOpen = $state(false);
</script>

<h1>Dropdown Menu</h1>

{#snippet menuButton(text: string, props: Record<string, unknown>)}
    <Button size="1" fullWidth variant="clear" {...props}>{text}</Button>
{/snippet}

{#snippet menuCheckbox(text: string, checked: boolean, props: Record<string, unknown>)}
    <Button size="1" fullWidth variant="clear" {...props}>
        <Flex align="center" justify="between" width="100%">
            <span>{text}</span>
            {#if checked}<span>✓</span>{/if}
        </Flex>
    </Button>
{/snippet}

{#snippet menuLabel(text: string)}
    <Text size="1" color="gray" muted style="padding: 4px 8px; display: block;" {...menu.label()}>
        {text}
    </Text>
{/snippet}

<Playground>
    {#snippet controls()}
        <ControlCheckbox label="loop" bind:checked={loop} />
        <ControlCheckbox label="closeOnSelect" bind:checked={closeOnSelect} />
        <ControlCheckbox label="closeOnEscape" bind:checked={closeOnEscape} />
        <ControlCheckbox label="closeOnOutsideClick" bind:checked={closeOnOutsideClick} />
    {/snippet}

    <Flex direction="column" gap="4">
        <div {...menu.root}>
            <Button variant="soft" {...menu.trigger}>Edit ▾</Button>

            <Portal>
                {#if menu.open}
                    <Panel variant="surface" p="1" outline {...menu.content}>
                        <Flex direction="column" gap="0">
                            <!-- Regular items -->
                            {@render menuButton('Undo', {
                                highlight: menu.isHighlighted('undo'),
                                ...menu.item('undo', { onSelect: () => (lastAction = 'undo') })
                            })}
                            {@render menuButton('Redo', {
                                highlight: menu.isHighlighted('redo'),
                                ...menu.item('redo', { onSelect: () => (lastAction = 'redo') })
                            })}

                            <Separator size="4" class="my-1" {...menu.separator()} />

                            <!-- Checkbox items (formatting) -->
                            <div {...menu.group()}>
                                {@render menuLabel('Formatting')}

                                {@render menuCheckbox('Bold', bold, {
                                    highlight: menu.isHighlighted('bold'),
                                    ...menu.checkboxItem('bold', {
                                        checked: bold,
                                        onCheckedChange: (v) => {
                                            bold = v;
                                            lastAction = `bold: ${v}`;
                                        }
                                    }).root
                                })}
                                {@render menuCheckbox('Italic', italic, {
                                    highlight: menu.isHighlighted('italic'),
                                    ...menu.checkboxItem('italic', {
                                        checked: italic,
                                        onCheckedChange: (v) => {
                                            italic = v;
                                            lastAction = `italic: ${v}`;
                                        }
                                    }).root
                                })}
                                {@render menuCheckbox('Underline', underline, {
                                    highlight: menu.isHighlighted('underline'),
                                    ...menu.checkboxItem('underline', {
                                        checked: underline,
                                        onCheckedChange: (v) => {
                                            underline = v;
                                            lastAction = `underline: ${v}`;
                                        }
                                    }).root
                                })}
                            </div>

                            <Separator size="4" class="my-1" {...menu.separator()} />

                            <!-- Radio group: alignment -->
                            {const alignGroup = menu.radioGroup('align', {
                                value: alignment,
                                onValueChange: (v) => {
                                    alignment = v;
                                    lastAction = `align: ${v}`;
                                }
                            })}
                            <div {...alignGroup.root}>
                                {@render menuLabel('Alignment')}

                                {#each alignments as alignValue (alignValue)}
                                    {const radioItem = alignGroup.radioItem(alignValue)}
                                    <Button
                                        size="1"
                                        fullWidth
                                        variant="clear"
                                        highlight={menu.isHighlighted(`align-${alignValue}`)}
                                        {...radioItem.root}
                                    >
                                        <Flex align="center" justify="between" width="100%">
                                            <span style="text-transform: capitalize;">{alignValue}</span>
                                            {#if alignment === alignValue}<span>●</span>{/if}
                                        </Flex>
                                    </Button>
                                {/each}
                            </div>

                            <Separator size="4" class="my-1" {...menu.separator()} />

                            <!-- Submenu: Insert -->
                            {const insertSub = menu.sub('insert')}
                            <div style="position: relative;">
                                <Button
                                    size="1"
                                    fullWidth
                                    variant="clear"
                                    highlight={menu.isHighlighted('insert')}
                                    {...insertSub.trigger}
                                    onclick={() => (subOpen = !subOpen)}
                                >
                                    <Flex align="center" justify="between" width="100%">
                                        <span>Insert</span>
                                        <span>▶</span>
                                    </Flex>
                                </Button>
                                {#if subOpen}
                                    <Panel
                                        variant="surface"
                                        p="1"
                                        outline
                                        style="position: absolute; left: 100%; top: 0; min-width: 160px; z-index: 10;"
                                        {...insertSub.content}
                                    >
                                        <Flex direction="column" gap="0">
                                            {@render menuButton(
                                                'Image',
                                                menu.item('insert-image', {
                                                    onSelect: () => {
                                                        lastAction = 'insert image';
                                                        subOpen = false;
                                                    }
                                                })
                                            )}
                                            {@render menuButton(
                                                'Table',
                                                menu.item('insert-table', {
                                                    onSelect: () => {
                                                        lastAction = 'insert table';
                                                        subOpen = false;
                                                    }
                                                })
                                            )}
                                            {@render menuButton(
                                                'Link',
                                                menu.item('insert-link', {
                                                    onSelect: () => {
                                                        lastAction = 'insert link';
                                                        subOpen = false;
                                                    }
                                                })
                                            )}
                                        </Flex>
                                    </Panel>
                                {/if}
                            </div>

                            <Separator size="4" class="my-1" {...menu.separator()} />

                            <!-- Disabled item -->

                            {@render menuButton('Delete (disabled)', {
                                disabled: true,
                                highlight: menu.isHighlighted('delete'),
                                ...menu.item('delete', { onSelect: () => (lastAction = 'delete') })
                            })}
                        </Flex>
                    </Panel>
                {/if}
            </Portal>
        </div>

        <Flex direction="column" gap="1" style="font-size: 13px; color: #666;">
            <span>Last action: <strong>{lastAction}</strong></span>
            <span>bold: {bold} · italic: {italic} · underline: {underline}</span>
            <span>alignment: {alignment}</span>
        </Flex>
    </Flex>
</Playground>
