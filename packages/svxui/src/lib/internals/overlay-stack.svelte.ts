const layers: string[] = $state([]);

export const overlayStack = {
    get layers() {
        return layers;
    },
    push(id: string): void {
        if (!layers.includes(id)) layers.push(id);
    },
    pop(id: string): void {
        const i = layers.indexOf(id);
        if (i !== -1) layers.splice(i, 1);
    },
    isActive(id: string): boolean {
        return layers.length > 0 && layers.at(-1) === id;
    },
    indexOf(id: string): number {
        return layers.indexOf(id);
    }
};
