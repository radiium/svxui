/**
 * Check if code running in browser or nodeJs
 * @returns true if run in browser else false
 */
export function isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.document !== 'undefined';
}

/**
 * Check if value is an object
 * @param value value to check
 * @returns true if value is an plain object else false
 */
export function isObject(value: unknown): value is Record<PropertyKey, unknown> {
    return value !== null && typeof value === 'object';
}

export function isNumber(value: any): value is number {
    return typeof value === 'number';
}

/**
 * Check if value is an HTMLElement
 * @param value value to check
 * @returns true if value is an HTMLElement else false
 */
export function isHtmlElement(value: unknown): value is HTMLElement {
    return value instanceof HTMLElement;
}

/**
 * Check if value is null or undefined
 * @param value value to check
 * @returns true if value is null or undefined
 */
export function isNil<T>(value: T | null | undefined): value is null | undefined {
    return value === null || value === undefined;
}

/**
 * Check if a string represents a non-negative integer (digits only)
 * @param value string to check
 * @returns true if the string contains only digits
 */
export function isIntegerString(value: string): boolean {
    return /^\d+$/.test(value);
}
