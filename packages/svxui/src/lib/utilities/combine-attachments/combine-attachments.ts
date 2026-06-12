import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';

type MaybeAttachment = (Attachment<HTMLElement> | (() => void)) | false | null | undefined;

function isAttachment(value: MaybeAttachment): value is Attachment {
    return typeof value === 'function';
}

export function combineAttachments(...attachments: MaybeAttachment[]) {
    return (node: HTMLElement) => {
        const cleanups = attachments
            .filter(isAttachment)
            .map((attachment) => untrack(() => attachment(node)))
            .filter(Boolean);

        return () => {
            for (const cleanup of cleanups.reverse()) {
                cleanup?.();
            }
        };
    };
}
