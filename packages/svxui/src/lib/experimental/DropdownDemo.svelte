<script lang="ts">
    import { createDropdown, type DropdownItem } from './builders.svelte.js';

    // ── Menu simple ──────────────────────────────────────────────────────────
    type Action = 'edit' | 'duplicate' | 'archive' | 'delete';

    const menuItems: DropdownItem<Action>[] = [
        { id: 'edit', label: '✏️  Edit' },
        { id: 'duplicate', label: '⧉  Duplicate' },
        { id: 'archive', label: '📦  Archive' },
        { id: 'delete', label: '🗑  Delete', disabled: true }
    ];

    let lastAction = $state<Action | null>(null);

    const menu = createDropdown<Action>({
        items: menuItems,
        onSelect: (id) => {
            lastAction = id;
        }
    });

    // ── Listbox (sélection) ──────────────────────────────────────────────────
    type Lang = 'en' | 'fr' | 'de' | 'es' | 'ja';

    const langItems: DropdownItem<Lang>[] = [
        { id: 'en', label: '🇬🇧  English' },
        { id: 'fr', label: '🇫🇷  Français' },
        { id: 'de', label: '🇩🇪  Deutsch' },
        { id: 'es', label: '🇪🇸  Español' },
        { id: 'ja', label: '🇯🇵  日本語' }
    ];

    let selectedLang = $state<Lang>('en');

    const listbox = createDropdown<Lang>({
        items: langItems,
        type: 'listbox',
        onSelect: (id) => {
            selectedLang = id;
        }
    });

    // ── Controlled ───────────────────────────────────────────────────────────
    let menuOpen = $state(false);

    const controlled = createDropdown<Action>({
        items: menuItems,
        open: () => menuOpen,
        onOpenChange: (v) => {
            menuOpen = v;
        },
        onSelect: (id) => {
            lastAction = id;
            menuOpen = false;
        }
    });

    // label du lang sélectionné pour affichage
    const currentLang = $derived(langItems.find((i) => i.id === selectedLang)?.label ?? '');
</script>

<div class="demo">
    <h2>Dropdown</h2>

    <!-- ── Menu ── -->
    <section>
        <h3>Menu — ↑↓ pour naviguer, Escape pour fermer</h3>
        <div class="trigger-wrap">
            <button {...menu.trigger} class="btn"> Actions ▾ </button>
            <ul {...menu.menu} class="menu">
                {#each menuItems as { id, label } (id)}
                    <li>
                        <button {...menu.item(id)} class="menu-item">
                            {label}
                        </button>
                    </li>
                {/each}
            </ul>
        </div>
        <pre class="debug">last action: {lastAction ?? '—'}</pre>
    </section>

    <!-- ── Listbox ── -->
    <section>
        <h3>Listbox — sélection de langue</h3>
        <div class="trigger-wrap">
            <button {...listbox.trigger} class="btn select-trigger">
                {langItems.find((i) => i.id === selectedLang)?.label ?? 'Select language'}
                <span class="chevron" aria-hidden="true">▾</span>
            </button>
            <ul {...listbox.menu} class="menu">
                {#each langItems as { id, label } (id)}
                    <li>
                        <button {...listbox.item(id)} class="menu-item" class:selected={selectedLang === id}>
                            {#if selectedLang === id}
                                <span aria-hidden="true">✓ </span>
                            {/if}
                            {label}
                        </button>
                    </li>
                {/each}
            </ul>
        </div>
        <pre class="debug">selected: {selectedLang}</pre>
    </section>

    <!-- ── Controlled ── -->
    <section>
        <h3>Controlled — open piloté de l'extérieur</h3>
        <div class="controls">
            <button
                onclick={() => {
                    menuOpen = true;
                }}
                class="btn">Force open</button
            >
            <button
                onclick={() => {
                    menuOpen = false;
                }}
                class="btn">Force close</button
            >
        </div>
        <div class="trigger-wrap">
            <button {...controlled.trigger} class="btn"> Actions (controlled) ▾ </button>
            <ul {...controlled.menu} class="menu">
                {#each menuItems as { id, label } (id)}
                    <li>
                        <button {...controlled.item(id)} class="menu-item">
                            {label}
                        </button>
                    </li>
                {/each}
            </ul>
        </div>
        <pre class="debug">menuOpen: {menuOpen} | last: {lastAction ?? '—'}</pre>
    </section>
</div>

<style>
    .demo {
        font-family: system-ui;
        max-width: 400px;
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }
    h3 {
        font-size: 0.9rem;
        color: #666;
        margin-bottom: 0.5rem;
    }

    .trigger-wrap {
        position: relative;
        display: inline-block;
    }

    .btn {
        padding: 0.5rem 1rem;
        border-radius: 7px;
        border: 1px solid #d0d0d0;
        cursor: pointer;
        font-size: 0.9rem;
        background: white;
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        transition: background 0.15s;
    }
    .btn:hover {
        background: #f4f4f4;
    }
    .btn:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: 2px;
    }

    /* chevron animé via data-state */
    .btn[data-state='open'] .chevron {
        transform: rotate(180deg);
    }
    .chevron {
        transition: transform 0.2s;
        display: inline-block;
    }

    .select-trigger {
        min-width: 180px;
        justify-content: space-between;
    }

    /* Menu */
    .menu {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        min-width: 180px;
        background: white;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        padding: 0.3rem;
        list-style: none;
        margin: 0;
        z-index: 20;
        animation: pop 0.12s ease;
    }
    .menu[hidden] {
        display: none;
    }

    .menu-item {
        width: 100%;
        display: flex;
        align-items: center;
        padding: 0.5rem 0.75rem;
        border: none;
        background: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 0.9rem;
        text-align: left;
        transition: background 0.1s;
        color: #222;
    }
    .menu-item:hover:not([aria-disabled='true']) {
        background: #f0f4ff;
    }
    .menu-item:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: -2px;
    }
    .menu-item[aria-disabled='true'] {
        color: #aaa;
        cursor: not-allowed;
    }
    .menu-item[data-state='disabled'] {
        opacity: 0.5;
    }

    /* checkmark pour listbox */
    .menu-item.selected {
        color: #3b82f6;
        font-weight: 500;
    }

    .controls {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
    }

    .debug {
        background: #f5f5f5;
        padding: 0.5rem 0.75rem;
        border-radius: 6px;
        font-size: 0.8rem;
        color: #555;
        margin: 0;
    }

    @keyframes pop {
        from {
            opacity: 0;
            transform: scale(0.97) translateY(-4px);
        }
        to {
            opacity: 1;
            transform: none;
        }
    }
</style>
