<script lang="ts">
    import { createToggle } from './builders.svelte.js';

    // ── Toggle button simple ─────────────────────────────────────────────────
    const bold = createToggle({ label: 'Bold', variant: 'button' });
    const italic = createToggle({ label: 'Italic', variant: 'button' });
    const underline = createToggle({ label: 'Underline', variant: 'button' });

    // ── Switch (sémantique on/off) ───────────────────────────────────────────
    const notifications = createToggle({
        label: 'Email notifications',
        variant: 'switch',
        defaultOpen: true
    });
    const darkMode = createToggle({ label: 'Dark mode', variant: 'switch' });
    const autoSave = createToggle({ label: 'Auto-save', variant: 'switch', defaultOpen: true });

    // ── Disabled ─────────────────────────────────────────────────────────────
    const disabledOff = createToggle({ label: 'Disabled (off)', disabled: true });
    const disabledOn = createToggle({ label: 'Disabled (on)', disabled: true, defaultOpen: true });

    // ── Controlled ───────────────────────────────────────────────────────────
    let masterEnabled = $state(false);

    const controlled = createToggle({
        label: 'Feature flag',
        variant: 'switch',
        open: () => masterEnabled,
        onOpenChange: (v) => {
            masterEnabled = v;
        }
    });
</script>

<div class="demo">
    <h2>Toggle</h2>

    <!-- ── Toolbar buttons ── -->
    <section>
        <h3>Toggle buttons — groupe de formatage texte</h3>
        <div class="toolbar" role="toolbar" aria-label="Text formatting">
            <button {...bold.root} class="toolbar-btn">
                <strong>B</strong>
            </button>
            <button {...italic.root} class="toolbar-btn">
                <em>I</em>
            </button>
            <button {...underline.root} class="toolbar-btn">
                <u>U</u>
            </button>
        </div>
        <p
            class="preview-text"
            style:font-weight={bold.state.isOpen ? 'bold' : 'normal'}
            style:font-style={italic.state.isOpen ? 'italic' : 'normal'}
            style:text-decoration={underline.state.isOpen ? 'underline' : 'none'}
        >
            The quick brown fox jumps over the lazy dog.
        </p>
        <pre class="debug">bold:{bold.state.isOpen} italic:{italic.state.isOpen} underline:{underline.state
                .isOpen}</pre>
    </section>

    <!-- ── Switches ── -->
    <section>
        <h3>Switches — rôle <code>switch</code>, aria-checked</h3>
        <div class="switch-list">
            {#each [{ b: notifications, label: 'Email notifications' }, { b: darkMode, label: 'Dark mode' }, { b: autoSave, label: 'Auto-save' }] as { b, label }, i (i)}
                <label class="switch-row">
                    <span class="switch-label">{label}</span>
                    <button {...b.root} class="switch">
                        <span class="switch-thumb" aria-hidden="true"></span>
                    </button>
                </label>
            {/each}
        </div>
        <pre class="debug">
notif:{notifications.state.isOpen} dark:{darkMode.state.isOpen} save:{autoSave.state.isOpen}</pre>
    </section>

    <!-- ── Disabled ── -->
    <section>
        <h3>États disabled</h3>
        <div class="toolbar">
            <button {...disabledOff.root} class="toolbar-btn">Off + disabled</button>
            <button {...disabledOn.root} class="toolbar-btn">On + disabled</button>
        </div>
    </section>

    <!-- ── Controlled ── -->
    <section>
        <h3>Controlled — piloté de l'extérieur</h3>
        <div class="controls">
            <button
                onclick={() => {
                    masterEnabled = true;
                }}
                class="btn">Force ON</button
            >
            <button
                onclick={() => {
                    masterEnabled = false;
                }}
                class="btn">Force OFF</button
            >
        </div>
        <label class="switch-row">
            <span class="switch-label">Feature flag</span>
            <button {...controlled.root} class="switch">
                <span class="switch-thumb" aria-hidden="true"></span>
            </button>
        </label>
        <pre class="debug">masterEnabled: {masterEnabled}</pre>
    </section>
</div>

<style>
    .demo {
        font-family: system-ui;
        max-width: 420px;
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

    /* ── Toolbar buttons ── */
    .toolbar {
        display: inline-flex;
        gap: 0.25rem;
        background: #f5f5f5;
        padding: 0.35rem;
        border-radius: 8px;
        border: 1px solid #e0e0e0;
    }
    .toolbar-btn {
        min-width: 2.2rem;
        height: 2.2rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid transparent;
        border-radius: 5px;
        background: none;
        cursor: pointer;
        font-size: 0.95rem;
        transition:
            background 0.12s,
            border-color 0.12s;
    }
    .toolbar-btn:hover:not([disabled]) {
        background: #e8e8e8;
    }
    .toolbar-btn:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: 1px;
    }
    /* state "on" via aria-pressed */
    .toolbar-btn[aria-pressed='true'] {
        background: white;
        border-color: #d0d0d0;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        color: #3b82f6;
    }
    .toolbar-btn[disabled] {
        opacity: 0.4;
        cursor: not-allowed;
    }

    .preview-text {
        padding: 0.6rem 0.9rem;
        border: 1px solid #e0e0e0;
        border-radius: 7px;
        font-size: 0.95rem;
        color: #333;
        transition:
            font-weight 0.1s,
            font-style 0.1s,
            text-decoration 0.1s;
    }

    /* ── Switch ── */
    .switch-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    .switch-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
    }
    .switch-label {
        font-size: 0.9rem;
        color: #333;
    }

    .switch {
        position: relative;
        width: 44px;
        height: 24px;
        background: #d0d0d0;
        border-radius: 99px;
        border: none;
        cursor: pointer;
        padding: 0;
        transition: background 0.2s;
    }
    .switch:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: 2px;
    }

    /* "on" via aria-checked */
    .switch[aria-checked='true'] {
        background: #3b82f6;
    }

    .switch-thumb {
        position: absolute;
        top: 3px;
        left: 3px;
        width: 18px;
        height: 18px;
        background: white;
        border-radius: 50%;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
        transition: transform 0.2s;
        pointer-events: none;
    }
    .switch[aria-checked='true'] .switch-thumb {
        transform: translateX(20px);
    }
    .switch[disabled] {
        opacity: 0.45;
        cursor: not-allowed;
    }

    .controls {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
    }
    .btn {
        padding: 0.4rem 0.8rem;
        border-radius: 6px;
        border: 1px solid #d0d0d0;
        cursor: pointer;
        font-size: 0.85rem;
        background: white;
    }
    .btn:hover {
        background: #f4f4f4;
    }

    .debug {
        background: #f5f5f5;
        padding: 0.5rem 0.75rem;
        border-radius: 6px;
        font-size: 0.8rem;
        color: #555;
        margin: 0;
        white-space: pre-wrap;
    }
</style>
