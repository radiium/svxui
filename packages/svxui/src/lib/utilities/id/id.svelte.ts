const urlAlphabet = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict';

/**
 * Generates a random URL-safe ID string.
 * Credit: {@link https://github.com/ai/nanoid}
 *
 * @param size Number of characters in the generated ID
 * @returns Random ID string of the given length
 */
export function useId(size = 10): string {
    let id = '';
    let i = size;
    while (i--) {
        id += urlAlphabet[(Math.random() * 64) | 0];
    }
    return id;
}
