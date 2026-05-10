import { Anatomy } from '../core/anatomy.js';
import { pipe } from '../core/pipe.js';
import { withAttr, withDataState, withGetter, withHandler, withId, withPart } from '../core/traits.js';
import type { Attrs } from '../core/types.js';
import { createBooleanState, type BooleanState, type BooleanStateOptions } from '../state/boolean-state.svelte.js';

export type DialogOptions = BooleanStateOptions & {
    descriptionId?: string;
    modal?: boolean;
};

export type DialogReturn = {
    trigger: Attrs;
    overlay: Attrs;
    content: Attrs;
    title: Attrs;
    description: Attrs;
    close: Attrs;
    state: BooleanState;
};

export function createDialog(opts: DialogOptions = {}): DialogReturn {
    const state = createBooleanState(opts);
    const anatomy = new Anatomy('dialog');
    const descId = opts.descriptionId ?? anatomy.id('description');

    function onOverlayClick(e: Event): void {
        if (e.target === e.currentTarget) state.close();
    }

    function onContentKeydown(e: Event): void {
        const ke = e as KeyboardEvent;
        if (ke.key === 'Escape') {
            ke.preventDefault();
            state.close();
        }
        trapFocusHandler(anatomy.id('content'))(e);
    }

    return {
        trigger: pipe(
            {},
            withPart('trigger'),
            withAttr('type', 'button'),
            withAttr('aria-haspopup', 'dialog'),
            withGetter('aria-expanded', () => state.isOpen),
            withGetter('aria-controls', () => (state.isOpen ? anatomy.id('content') : undefined)),
            withHandler('onclick', () => state.open()),
            withDataState(() => (state.isOpen ? 'open' : 'closed'))
        ),

        overlay: pipe(
            {},
            withPart('overlay'),
            withAttr('aria-hidden', true),
            withGetter('hidden', () => !state.isOpen),
            withHandler('onclick', onOverlayClick),
            withDataState(() => (state.isOpen ? 'open' : 'closed'))
        ),

        content: pipe(
            {},
            withPart('content'),
            withId(anatomy, 'content'),
            withAttr('role', opts.modal !== false ? 'dialog' : 'alertdialog'),
            withAttr('aria-modal', opts.modal !== false ? true : undefined),
            withGetter('aria-labelledby', () => anatomy.id('title')),
            withAttr('aria-describedby', descId),
            withGetter('hidden', () => !state.isOpen),
            withHandler('onkeydown', onContentKeydown),
            withDataState(() => (state.isOpen ? 'open' : 'closed'))
        ),

        title: pipe({}, withPart('title'), withId(anatomy, 'title')),

        description: pipe({}, withPart('description'), withAttr('id', descId)),

        close: pipe(
            {},
            withPart('close'),
            withAttr('type', 'button'),
            withAttr('aria-label', 'Close dialog'),
            withHandler('onclick', () => state.close())
        ),

        state
    };
}

function trapFocusHandler(contentId: string): (e: Event) => void {
    return (e: Event) => {
        const ke = e as KeyboardEvent;
        if (ke.key !== 'Tab') return;

        const container = document.getElementById(contentId);
        if (!container) return;

        const focusable = Array.from(
            container.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), ' +
                    'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
        );

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (ke.shiftKey && document.activeElement === first) {
            ke.preventDefault();
            last.focus();
        } else if (!ke.shiftKey && document.activeElement === last) {
            ke.preventDefault();
            first.focus();
        }
    };
}
