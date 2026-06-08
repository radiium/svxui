import { isBrowser } from '$lib/internals/is.js';
import { on } from 'svelte/events';
import { createSubscriber } from 'svelte/reactivity';
import { getStorage } from './internals/get-storage.js';
import { proxy } from './internals/proxy.js';
import type { PersistedStateOptions, PersistedStateSerializer, PersistedStateType } from './types.js';

/**
 * Creates reactive state that is persisted and synchronized across browser sessions and tabs using Web Storage.
 */
export class PersistedState<T> {
    #current: T | undefined;
    #key: string;
    #serializer: PersistedStateSerializer<T>;
    #syncTabs: boolean;
    #connected: boolean;
    #storageType: PersistedStateType;
    #storage?: Storage;
    #subscribe?: VoidFunction;
    #update: VoidFunction | undefined;
    #proxies = new WeakMap();
    #storageCleanup?: VoidFunction;

    constructor(key: string, initialValue?: T, options?: PersistedStateOptions<T>) {
        const {
            storageType = 'local',
            serializer = { serialize: JSON.stringify, deserialize: JSON.parse },
            syncTabs = true,
            connected = true
        } = options ?? {};

        this.#key = key;
        this.#current = initialValue;
        this.#serializer = serializer;
        this.#syncTabs = syncTabs;
        this.#connected = connected;
        this.#storageType = storageType;

        if (!isBrowser()) return;

        const storage = getStorage(storageType, window);
        this.#storage = storage;

        const existingValue = storage.getItem(key);
        if (existingValue !== null) {
            this.#current = this.#deserialize(existingValue);
        } else {
            this.#serialize(initialValue);
        }

        this.#setupStorageListener();
    }

    /**
     * Current persisted value. Reads from storage when connected, from memory otherwise.
     * On write, serializes to storage and triggers reactive subscribers.
     */
    get current(): T {
        this.#subscribe?.();

        let root: T | undefined;
        if (this.#connected) {
            // when we're connected to storage, we use storage as the source of truth
            const storageItem = this.#storage?.getItem(this.#key);
            root = storageItem ? this.#deserialize(storageItem) : this.#current;
        } else {
            // when we're not connected to storage, we use the current value in memory
            root = this.#current;
        }
        return proxy(
            root,
            root,
            this.#proxies,
            this.#subscribe?.bind(this),
            this.#update?.bind(this),
            this.#serialize.bind(this)
        );
    }

    set current(newValue: T) {
        this.#serialize(newValue);
        this.#update?.();
    }

    #handleStorageEvent = (event: StorageEvent): void => {
        if (event.key !== this.#key || event.newValue === null) return;
        this.#current = this.#deserialize(event.newValue);
        this.#update?.();
    };

    #deserialize = (value: string): T | undefined => {
        try {
            return this.#serializer.deserialize(value);
        } catch (error) {
            console.error(`Error when parsing "${value}" from persisted store "${this.#key}"`, error);
            return;
        }
    };

    #serialize = (value: T | undefined): void => {
        if (!this.#connected) {
            this.#current = value;
            return;
        }

        try {
            if (value !== undefined) {
                this.#storage?.setItem(this.#key, this.#serializer.serialize(value));
            }
        } catch (error) {
            console.error(
                `Error when writing value from persisted store "${this.#key}" to ${this.#storage}`,
                error
            );
        }
    };

    /**
     * Set up the reactive subscriber and optional cross-tab storage event listener.
     */
    #setupStorageListener = (): void => {
        if (!isBrowser() || !this.#connected) return;

        this.#subscribe = createSubscriber((update) => {
            this.#update = update;

            this.#storageCleanup =
                this.#connected && this.#syncTabs && this.#storageType === 'local'
                    ? on(window, 'storage', this.#handleStorageEvent)
                    : undefined;

            return () => {
                this.#storageCleanup?.();
                this.#storageCleanup = undefined;
                this.#update = undefined;
            };
        });
    };

    /**
     * Tear down the reactive subscriber and storage event listener.
     */
    #teardownStorageListener = (): void => {
        this.#storageCleanup?.();
        this.#storageCleanup = undefined;
        this.#subscribe = undefined;
    };

    /**
     * Whether the instance is currently connected to storage.
     */
    get connected(): boolean {
        return this.#connected;
    }

    /**
     * Disconnect from storage, preserving the current value in memory.
     */
    disconnect = (): void => {
        if (!this.#connected) return;
        // capture current value from storage before removing
        const storageItem = this.#storage?.getItem(this.#key);
        if (storageItem) {
            this.#current = this.#deserialize(storageItem);
        }
        this.#connected = false;
        this.#storage?.removeItem(this.#key);
        this.#teardownStorageListener();
    };

    /**
     * Reconnect to storage and persist the current in-memory value.
     */
    connect = (): void => {
        if (this.#connected) return;
        this.#connected = true;
        this.#serialize(this.#current);
        this.#setupStorageListener();
    };
}
