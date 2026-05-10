<script lang="ts">
    import { createAccordion } from './builders.svelte.js';

    // ── Uncontrolled single (défaut) ─────────────────────────────────────────
    const single = createAccordion({
        items: ['shipping', 'returns', 'warranty'],
        defaultValue: 'shipping'
    });

    // ── Uncontrolled multiple ────────────────────────────────────────────────
    const multiple = createAccordion({
        items: ['html', 'css', 'js'],
        mode: 'multiple',
        defaultValue: new Set(['html', 'css'])
    });

    // ── Controlled ───────────────────────────────────────────────────────────
    type Section = 'billing' | 'address' | 'payment';
    let controlled = $state<Section | null>('billing');

    const controlledAcc = createAccordion<Section>({
        items: ['billing', 'address', 'payment'],
        value: () => controlled,
        onChange: (v: Section | Set<Section> | null) => {
            controlled = v as Section | null;
        }
    });

    const sections: Record<Section, { label: string; content: string }> = {
        billing: { label: 'Billing Info', content: 'Name, company, VAT number...' },
        address: { label: 'Shipping Address', content: 'Street, city, postal code...' },
        payment: { label: 'Payment Method', content: 'Card number, expiry, CVV...' }
    };
</script>

<div class="demo">
    <h2>Accordion</h2>

    <!-- ── Single ── -->
    <section>
        <h3>Single (uncontrolled) — <code>defaultValue="shipping"</code></h3>
        <div {...single.root} class="accordion">
            {#each ['shipping', 'returns', 'warranty'] as id, i (i)}
                <div class="item">
                    <button {...single.trigger(id as any)} class="trigger">
                        {id}
                        <span class="icon" aria-hidden="true">▾</span>
                    </button>
                    <div {...single.panel(id as any)} class="panel">
                        <p>Content for <strong>{id}</strong>. Lorem ipsum dolor sit amet.</p>
                    </div>
                </div>
            {/each}
        </div>
        <pre class="debug">open: {single.state.raw ?? 'none'}</pre>
    </section>

    <!-- ── Multiple ── -->
    <section>
        <h3>Multiple (uncontrolled) — <code>defaultValue=Set(['html','css'])</code></h3>
        <div {...multiple.root} class="accordion">
            {#each [{ id: 'html', label: 'HTML', content: 'Semantic markup, forms, tables...' }, { id: 'css', label: 'CSS', content: 'Flexbox, Grid, custom properties...' }, { id: 'js', label: 'JS', content: 'ES2024, async/await, modules...' }] as item, i (i)}
                <div class="item">
                    <button {...multiple.trigger(item.id)} class="trigger">
                        {item.label}
                        <span class="icon" aria-hidden="true">▾</span>
                    </button>
                    <div {...multiple.panel(item.id)} class="panel">
                        <p>{item.content}</p>
                    </div>
                </div>
            {/each}
        </div>
        <pre class="debug">open: [{[...(multiple.state.raw instanceof Set ? multiple.state.raw : [])].join(
                ', '
            )}]</pre>
    </section>

    <!-- ── Controlled ── -->
    <section>
        <h3>Controlled — valeur pilotée depuis l'extérieur</h3>
        <div class="controls">
            {#each Object.keys(sections) as key, i (i)}
                <button
                    onclick={() => {
                        controlled = controlled === key ? null : (key as Section);
                    }}
                    class:active={controlled === key}
                >
                    {key}
                </button>
            {/each}
            <button
                onclick={() => {
                    controlled = null;
                }}>Reset</button
            >
        </div>
        <div {...controlledAcc.root} class="accordion">
            {#each Object.entries(sections) as [id, { label, content }], i (i)}
                <div class="item">
                    <button {...controlledAcc.trigger(id as Section)} class="trigger">
                        {label}
                        <span class="icon" aria-hidden="true">▾</span>
                    </button>
                    <div {...controlledAcc.panel(id as Section)} class="panel">
                        <p>{content}</p>
                    </div>
                </div>
            {/each}
        </div>
        <pre class="debug">controlled value: {controlled ?? 'null'}</pre>
    </section>
</div>

<style>
    .demo {
        font-family: system-ui;
        max-width: 540px;
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }
    h3 {
        font-size: 0.9rem;
        color: #666;
        margin-bottom: 0.5rem;
    }
    code {
        background: #f0f0f0;
        padding: 0 0.3em;
        border-radius: 3px;
        font-size: 0.85em;
    }

    .accordion {
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        overflow: hidden;
    }
    .item + .item {
        border-top: 1px solid #e0e0e0;
    }

    .trigger {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 1rem;
        background: none;
        border: none;
        cursor: pointer;
        font-size: 0.95rem;
        font-weight: 500;
        text-align: left;
        transition: background 0.15s;
    }
    .trigger:hover {
        background: #f8f8f8;
    }
    .trigger:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: -2px;
    }

    /* Rotation de l'icône via data-state */
    .trigger[data-state='open'] .icon {
        transform: rotate(180deg);
    }
    .icon {
        transition: transform 0.2s;
        display: inline-block;
    }

    .panel {
        padding: 0.75rem 1rem;
        background: #fafafa;
    }
    .panel[hidden] {
        display: none;
    }

    .controls {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        margin-bottom: 0.75rem;
    }
    .controls button {
        padding: 0.35rem 0.75rem;
        border-radius: 6px;
        border: 1px solid #d0d0d0;
        cursor: pointer;
        background: white;
        font-size: 0.85rem;
    }
    .controls button.active {
        background: #3b82f6;
        color: white;
        border-color: #3b82f6;
    }

    .debug {
        background: #f5f5f5;
        padding: 0.5rem 0.75rem;
        border-radius: 6px;
        font-size: 0.8rem;
        color: #555;
        margin: 0;
    }
</style>
