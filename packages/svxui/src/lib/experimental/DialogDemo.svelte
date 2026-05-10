<script lang="ts">
    import { createDialog } from './builders.svelte.js';

    // ── Modal (défaut) ───────────────────────────────────────────────────────
    const modal = createDialog({ modal: true });

    // ── Non-modal (alertdialog) ──────────────────────────────────────────────
    const alert = createDialog({ modal: false });

    // ── Controlled ───────────────────────────────────────────────────────────
    let isOpen = $state(false);
    let confirmResult = $state<'confirmed' | 'cancelled' | null>(null);

    const confirm = createDialog({
        open: () => isOpen,
        onOpenChange: (v) => {
            isOpen = v;
        }
    });

    function handleConfirm() {
        confirmResult = 'confirmed';
        isOpen = false;
    }
    function handleCancel() {
        confirmResult = 'cancelled';
        isOpen = false;
    }
</script>

<div class="demo">
    <h2>Dialog</h2>

    <!-- ── Modal ── -->
    <section>
        <h3>Modal — Escape pour fermer, focus trapé, clic overlay ferme</h3>
        <button {...modal.trigger} class="btn">Open modal dialog</button>

        <!-- Overlay + Dialog -->
        <div {...modal.overlay} class="overlay" />
        <div {...modal.content} class="dialog" role="dialog">
            <header class="dialog-header">
                <h2 {...modal.title} class="dialog-title">Edit Profile</h2>
                <button {...modal.close} class="close-btn" aria-label="Close">✕</button>
            </header>
            <p {...modal.description} class="dialog-desc">Update your public profile information below.</p>
            <div class="dialog-body">
                <label>
                    Display name
                    <input type="text" value="Jane Doe" />
                </label>
                <label>
                    Bio
                    <textarea rows="3">Frontend developer & open source contributor.</textarea>
                </label>
            </div>
            <footer class="dialog-footer">
                <button class="btn btn-ghost" onclick={() => modal.state.close()}>Cancel</button>
                <button class="btn btn-primary" onclick={() => modal.state.close()}>Save changes</button>
            </footer>
        </div>
        <pre class="debug">isOpen: {modal.state.isOpen}</pre>
    </section>

    <!-- ── Alert dialog ── -->
    <section>
        <h3>Non-modal — rôle <code>alertdialog</code></h3>
        <button {...alert.trigger} class="btn">Open alert dialog</button>

        <div {...alert.overlay} class="overlay" />
        <div {...alert.content} class="dialog dialog-sm">
            <header class="dialog-header">
                <h2 {...alert.title} class="dialog-title">⚠️ Connection lost</h2>
            </header>
            <p {...alert.description} class="dialog-desc">
                Your session has expired. Please save your work and reconnect.
            </p>
            <footer class="dialog-footer">
                <button class="btn btn-primary" onclick={() => alert.state.close()}>Dismiss</button>
            </footer>
        </div>
        <pre class="debug">isOpen: {alert.state.isOpen}</pre>
    </section>

    <!-- ── Controlled confirmation ── -->
    <section>
        <h3>Controlled — dialog de confirmation</h3>
        <button
            class="btn btn-danger"
            onclick={() => {
                isOpen = true;
                confirmResult = null;
            }}
        >
            Delete account
        </button>
        {#if confirmResult}
            <span class="result" class:confirmed={confirmResult === 'confirmed'}>
                → {confirmResult}
            </span>
        {/if}

        <div {...confirm.overlay} class="overlay" />
        <div {...confirm.content} class="dialog dialog-sm">
            <header class="dialog-header">
                <h2 {...confirm.title} class="dialog-title">Delete your account?</h2>
            </header>
            <p {...confirm.description} class="dialog-desc">
                This action is <strong>irreversible</strong>. All your data will be permanently removed.
            </p>
            <footer class="dialog-footer">
                <button class="btn btn-ghost" onclick={handleCancel}>Cancel</button>
                <button class="btn btn-danger" onclick={handleConfirm}>Yes, delete</button>
            </footer>
        </div>
        <pre class="debug">isOpen: {isOpen} | result: {confirmResult ?? '—'}</pre>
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

    /* Buttons */
    .btn {
        padding: 0.5rem 1rem;
        border-radius: 7px;
        border: 1px solid #d0d0d0;
        cursor: pointer;
        font-size: 0.9rem;
        background: white;
        transition:
            background 0.15s,
            box-shadow 0.15s;
    }
    .btn:hover {
        background: #f4f4f4;
    }
    .btn:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: 2px;
    }
    .btn-primary {
        background: #3b82f6;
        color: white;
        border-color: #3b82f6;
    }
    .btn-primary:hover {
        background: #2563eb;
    }
    .btn-ghost {
        background: transparent;
        border-color: transparent;
    }
    .btn-ghost:hover {
        background: #f0f0f0;
    }
    .btn-danger {
        background: #ef4444;
        color: white;
        border-color: #ef4444;
    }
    .btn-danger:hover {
        background: #dc2626;
    }

    /* Overlay */
    .overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(2px);
        z-index: 40;
        animation: fadeIn 0.15s ease;
    }
    .overlay[hidden] {
        display: none;
    }

    /* Dialog */
    .dialog {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 50;
        background: white;
        border-radius: 12px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
        width: min(90vw, 480px);
        animation: slideIn 0.2s ease;
    }
    .dialog[hidden] {
        display: none;
    }
    .dialog-sm {
        width: min(90vw, 360px);
    }

    .dialog-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1.25rem 1.25rem 0.5rem;
    }
    .dialog-title {
        margin: 0;
        font-size: 1.1rem;
    }
    .close-btn {
        background: none;
        border: none;
        cursor: pointer;
        font-size: 1rem;
        color: #888;
        padding: 0.25rem 0.5rem;
        border-radius: 5px;
    }
    .close-btn:hover {
        background: #f0f0f0;
        color: #333;
    }
    .close-btn:focus-visible {
        outline: 2px solid #3b82f6;
    }

    .dialog-desc {
        margin: 0;
        padding: 0 1.25rem 0.75rem;
        color: #666;
        font-size: 0.9rem;
    }

    .dialog-body {
        padding: 0 1.25rem 0.75rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
    .dialog-body label {
        display: flex;
        flex-direction: column;
        gap: 0.3rem;
        font-size: 0.85rem;
        font-weight: 500;
        color: #444;
    }
    .dialog-body input,
    .dialog-body textarea {
        border: 1px solid #d0d0d0;
        border-radius: 6px;
        padding: 0.45rem 0.65rem;
        font-size: 0.9rem;
        font-family: inherit;
        resize: vertical;
    }
    .dialog-body input:focus,
    .dialog-body textarea:focus {
        outline: 2px solid #3b82f6;
        border-color: transparent;
    }

    .dialog-footer {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
        padding: 0.75rem 1.25rem 1.25rem;
    }

    .result {
        font-size: 0.85rem;
        margin-left: 0.5rem;
    }
    .result.confirmed {
        color: #16a34a;
    }
    .result:not(.confirmed) {
        color: #dc2626;
    }

    .debug {
        background: #f5f5f5;
        padding: 0.5rem 0.75rem;
        border-radius: 6px;
        font-size: 0.8rem;
        color: #555;
        margin: 0;
    }

    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translate(-50%, -52%);
        }
        to {
            opacity: 1;
            transform: translate(-50%, -50%);
        }
    }
</style>
