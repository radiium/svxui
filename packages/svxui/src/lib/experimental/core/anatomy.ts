import { useId } from '$lib/utilities/use-id/index.js';

export class Anatomy {
    readonly #ns: string;

    constructor(pattern: string) {
        this.#ns = `${pattern}-${useId()}`;
    }

    id(part: string, key?: unknown): string {
        return key !== undefined ? `${this.#ns}-${part}-${String(key)}` : `${this.#ns}-${part}`;
    }
}
