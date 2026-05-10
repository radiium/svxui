<script lang="ts">
    import { createTabs } from './builders.svelte.js';

    type HTab = 'preview' | 'code' | 'docs';
    type VTab = 'account' | 'security' | 'notifications';

    // ── Horizontal, activation automatique (défaut) ──────────────────────────
    const horizontal = createTabs<HTab>({
        items: ['preview', 'code', 'docs'],
        defaultValue: 'preview'
    });

    // ── Vertical, activation manuelle (Enter/Space requis) ───────────────────
    const vertical = createTabs<VTab>({
        items: ['account', 'security', 'notifications'],
        defaultValue: 'account',
        orientation: 'vertical',
        activationMode: 'manual'
    });

    // ── Controlled ───────────────────────────────────────────────────────────
    let activeTab = $state<HTab>('preview');

    const controlled = createTabs<HTab>({
        items: ['preview', 'code', 'docs'],
        value: () => activeTab,
        onChange: (v) => {
            activeTab = v as HTab;
        }
    });

    const hContent: Record<HTab, string> = {
        preview: '🖼 Rendered output appears here.',
        code: '```svelte\n<Button variant="primary">Click me</Button>```',
        docs: '📖 Props, slots, and examples documented here.'
    };

    const vContent: Record<VTab, string> = {
        account: 'Edit your display name, avatar, and email.',
        security: 'Change password, enable 2FA, manage sessions.',
        notifications: 'Configure email, push, and in-app alerts.'
    };
</script>

<div class="demo">
    <h2>Tabs</h2>

    <!-- ── Horizontal auto ── -->
    <section>
        <h3>Horizontal — activation automatique</h3>
        <div {...horizontal.root} class="tabs-root">
            <div {...horizontal.list} class="tablist">
                {#each ['preview', 'code', 'docs'] as id (id)}
                    <button {...horizontal.trigger(id as HTab)} class="tab">
                        {id.charAt(0).toUpperCase() + id.slice(1)}
                    </button>
                {/each}
            </div>
            {#each ['preview', 'code', 'docs'] as id (id)}
                <div {...horizontal.panel(id as HTab)} class="tabpanel">
                    <p>{hContent[id as HTab]}</p>
                </div>
            {/each}
        </div>
        <pre class="debug">active: {horizontal.state.raw}</pre>
    </section>

    <!-- ── Vertical manual ── -->
    <section>
        <h3>Vertical — activation manuelle (↑↓ pour naviguer, Enter pour activer)</h3>
        <div {...vertical.root} class="tabs-root vertical">
            <div {...vertical.list} class="tablist">
                {#each ['account', 'security', 'notifications'] as id (id)}
                    <button {...vertical.trigger(id as VTab)} class="tab">
                        {id.charAt(0).toUpperCase() + id.slice(1)}
                    </button>
                {/each}
            </div>
            <div class="panels">
                {#each ['account', 'security', 'notifications'] as id (id)}
                    <div {...vertical.panel(id as VTab)} class="tabpanel">
                        <p>{vContent[id as VTab]}</p>
                    </div>
                {/each}
            </div>
        </div>
        <pre class="debug">active: {vertical.state.raw}</pre>
    </section>

    <!-- ── Controlled ── -->
    <section>
        <h3>Controlled — piloté depuis l'extérieur</h3>
        <div class="controls">
            {#each ['preview', 'code', 'docs'] as id (id)}
                <button
                    onclick={() => {
                        activeTab = id as HTab;
                    }}
                    class:active={activeTab === id}
                >
                    Set "{id}"
                </button>
            {/each}
        </div>
        <div {...controlled.root} class="tabs-root">
            <div {...controlled.list} class="tablist">
                {#each ['preview', 'code', 'docs'] as id (id)}
                    <button {...controlled.trigger(id as HTab)} class="tab">
                        {id.charAt(0).toUpperCase() + id.slice(1)}
                    </button>
                {/each}
            </div>
            {#each ['preview', 'code', 'docs'] as id (id)}
                <div {...controlled.panel(id as HTab)} class="tabpanel">
                    <p>{hContent[id as HTab]}</p>
                </div>
            {/each}
        </div>
        <pre class="debug">activeTab (external state): {activeTab}</pre>
    </section>
</div>

<style>
    .demo {
        font-family: system-ui;
        max-width: 600px;
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }
    h3 {
        font-size: 0.9rem;
        color: #666;
        margin-bottom: 0.5rem;
    }

    /* ── Horizontal ── */
    .tablist {
        display: flex;
        border-bottom: 2px solid #e0e0e0;
    }
    .tab {
        padding: 0.6rem 1.1rem;
        border: none;
        background: none;
        cursor: pointer;
        font-size: 0.9rem;
        color: #666;
        border-bottom: 2px solid transparent;
        margin-bottom: -2px;
        transition:
            color 0.15s,
            border-color 0.15s;
    }
    .tab[aria-selected='true'] {
        color: #3b82f6;
        border-bottom-color: #3b82f6;
        font-weight: 600;
    }
    .tab:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: 2px;
        border-radius: 4px;
    }

    .tabpanel {
        padding: 1rem;
        background: #fafafa;
        border: 1px solid #e0e0e0;
        border-top: none;
        border-radius: 0 0 8px 8px;
    }
    .tabpanel[hidden] {
        display: none;
    }

    /* ── Vertical ── */
    .tabs-root.vertical .tablist {
        flex-direction: column;
        border-bottom: none;
        border-right: 2px solid #e0e0e0;
        width: 160px;
        flex-shrink: 0;
    }
    .tabs-root.vertical {
        display: flex;
        align-items: stretch;
    }
    .tabs-root.vertical .tab {
        border-bottom: none;
        border-right: 2px solid transparent;
        margin-bottom: 0;
        margin-right: -2px;
        text-align: left;
        padding: 0.65rem 1rem;
    }
    .tabs-root.vertical .tab[aria-selected='true'] {
        color: #3b82f6;
        border-right-color: #3b82f6;
    }
    .tabs-root.vertical .panels {
        flex: 1;
    }
    .tabs-root.vertical .tabpanel {
        height: 100%;
        border: 1px solid #e0e0e0;
        border-left: none;
        border-radius: 0 8px 8px 0;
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
