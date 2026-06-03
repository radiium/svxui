import { kbd } from '$lib/internals/kbd.js';
import { useId } from '$lib/utilities/use-id/use-id.svelte.js';
import { flushSync } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { buildActiveDescendantConfig } from './internals/build-active-descendant-config.js';
import type { ActiveDescendantOptions } from './types.js';

/**
 * Manages keyboard navigation using the aria-activedescendant pattern.
 * Focus stays on the container while a virtual cursor moves between items.
 */
export function activeDescendant(options?: ActiveDescendantOptions): Attachment<HTMLElement> {
    return (node: HTMLElement) => {
        const config = buildActiveDescendantConfig(options);
        let currentIndex = -1;
        let items: HTMLElement[] = [];

        /** Get navigable items within the group, excluding disabled and hidden elements. */
        function getItems(): HTMLElement[] {
            return Array.from(node.querySelectorAll<HTMLElement>(config.target)).filter((el) => {
                return (
                    !el.hasAttribute('disabled') &&
                    el.getAttribute('aria-disabled') !== 'true' &&
                    el.getAttribute('aria-disabled') !== '' &&
                    el.getAttribute('aria-hidden') !== 'true' &&
                    el.getAttribute('aria-hidden') !== '' &&
                    el.offsetParent !== null
                );
            });
        }

        /**
         * Ensure each item has an id, generating one if missing.
         */
        function ensureItemIds(): void {
            items.forEach((item, i) => {
                if (!item.id) {
                    item.id = `activedescendant-item-${i}-${useId()}`;
                }
            });
        }

        /**
         * Resolve the initial active item index from the config.
         */
        function getInitialIndex(): number {
            if (items.length === 0) return -1;
            if (typeof config.initialIndex === 'number') {
                return Math.min(Math.max(0, config.initialIndex), items.length - 1);
            } else if (config.initialIndex === 'last') {
                return items.length - 1;
            }
            return 0; // 'first' or default
        }

        /**
         * Update aria-selected and aria-activedescendant to reflect the current active item.
         */
        function setActiveItem(index: number): void {
            items.forEach((item, i) => {
                item.setAttribute('aria-selected', i === index ? 'true' : 'false');
            });

            if (index >= 0 && index < items.length) {
                node.setAttribute('aria-activedescendant', items[index].id);
            } else {
                node.removeAttribute('aria-activedescendant');
            }
        }

        /**
         * Move the virtual cursor to the item at the given index.
         */
        function navigateToItem(index: number): void {
            if (index < 0 || index >= items.length) return;
            if (currentIndex === index) return;

            currentIndex = index;
            setActiveItem(currentIndex);

            if (config.activateOnNavigate) {
                items[index].click();
            }
        }

        /**
         * Handle keydown navigation events.
         */
        function onKeydown(event: KeyboardEvent): void {
            if (items.length === 0) return;
            if (!config.allowedKeys.includes(event.key)) return;

            let newIndex = currentIndex;

            switch (event.key) {
                case config.nextKey:
                    event.preventDefault();
                    newIndex = currentIndex + 1;
                    if (newIndex >= items.length) {
                        newIndex = config.loop ? 0 : items.length - 1;
                    }
                    break;

                case config.prevKey:
                    event.preventDefault();
                    newIndex = currentIndex - 1;
                    if (newIndex < 0) {
                        newIndex = config.loop ? items.length - 1 : 0;
                    }
                    break;

                case kbd.HOME:
                    event.preventDefault();
                    newIndex = 0;
                    break;

                case kbd.END:
                    event.preventDefault();
                    newIndex = items.length - 1;
                    break;
            }

            navigateToItem(newIndex);
        }

        /**
         * Update the current index when an item is clicked.
         */
        function onClick(event: MouseEvent): void {
            const target = (event.target as HTMLElement).closest(config.target) as HTMLElement;

            if (target && node.contains(target) && items.includes(target)) {
                const index = items.indexOf(target);
                currentIndex = index;
                setActiveItem(currentIndex);
            }
        }

        /**
         * Handle DOM mutations to refresh the item list and adjust the current index.
         */
        function onMutate(): void {
            const oldLength = items.length;
            items = getItems();
            ensureItemIds();

            if (currentIndex >= items.length) {
                currentIndex = Math.max(0, items.length - 1);
            }

            if (oldLength !== items.length) {
                setActiveItem(currentIndex);
            }
        }

        // Initialisation
        flushSync();
        items = getItems();
        ensureItemIds();
        currentIndex = getInitialIndex();
        setActiveItem(currentIndex);

        // Le container doit pouvoir recevoir le focus
        if (!node.hasAttribute('tabindex')) {
            node.setAttribute('tabindex', '0');
        }

        node.addEventListener('keydown', onKeydown);
        node.addEventListener('click', onClick);

        const mutationObserver = new MutationObserver(onMutate);
        mutationObserver.observe(node, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['disabled', 'aria-disabled']
        });

        return () => {
            node.removeEventListener('keydown', onKeydown);
            node.removeEventListener('click', onClick);
            mutationObserver.disconnect();
            node.removeAttribute('aria-activedescendant');
        };
    };
}
