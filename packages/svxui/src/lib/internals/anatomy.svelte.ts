import { createAttachmentKey, type Attachment } from 'svelte/attachments';

export type PartData<Name extends string, Part extends string> = {
    readonly id: string;
    readonly ref: HTMLElement | null;
    readonly dataAttr: `data-${Name}-${Part}`;
    readonly selector: `[data-${Name}-${Part}]`;
    readonly attachKey: ReturnType<typeof createAttachmentKey>;
    attachRef: Attachment<HTMLElement>;
    focus(): void;
};

type AnatomyParts<Name extends string, Parts extends readonly string[]> = {
    [P in Parts[number]]: (key?: string | number) => PartData<Name, P>;
};

const toKebabCase = (value: string) =>
    value
        .replace(/([A-Z])([A-Z])/g, '$1-$2')
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .replace(/[\s_]+/g, '-')
        .toLowerCase();

let _count = 0;

export class Anatomy<Name extends string, const Parts extends readonly string[]> {
    readonly #name: Name;
    readonly #uid: string;
    readonly parts: AnatomyParts<Name, Parts>;

    constructor(name: Name, parts: Parts) {
        this.#name = name;
        this.#uid = String(++_count);

        this.parts = parts.reduce<AnatomyParts<Name, Parts>>(
            (acc, p) => {
                (acc as Record<string, (key?: string | number) => PartData<Name, string>>)[p] = (key?: string | number) =>
                    this.#buildPart(p, key);
                return acc;
            },
            {} as AnatomyParts<Name, Parts>
        );
    }

    #buildPart<P extends Parts[number]>(part: P, rawKey?: string | number): PartData<Name, P> {
        const key = typeof rawKey === 'string' ? toKebabCase(rawKey) : rawKey;
        const attachKey = createAttachmentKey();
        const dataAttr = `data-${this.#name}-${String(part)}`;
        const resolvedId =
            key !== undefined
                ? `${this.#name}-${String(part)}-${key}-${this.#uid}`
                : `${this.#name}-${String(part)}-${this.#uid}`;

        let id = $state<string>(resolvedId);
        let ref = $state<HTMLElement | null>(null);

        const data: PartData<Name, P> = {
            get id() {
                return id;
            },
            get ref() {
                return ref;
            },
            get dataAttr() {
                return dataAttr as `data-${Name}-${P}`;
            },
            get selector() {
                return `[${dataAttr}]` as `[data-${Name}-${P}]`;
            },
            get attachKey() {
                return attachKey;
            },
            attachRef: (node: HTMLElement) => {
                ref = node;
                if (node.id) id = node.id;
                else node.id = id;

                return () => (ref = null);
            },
            focus: () => {
                ref?.focus();
            }
        };

        return data;
    }
}
