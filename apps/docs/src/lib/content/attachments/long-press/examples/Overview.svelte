<script lang="ts">
    import { Button, longPress, type ButtonVariant } from 'svxui';

    let active = $state(false);
    let variant = $derived<ButtonVariant>(active ? 'solid' : 'soft');
    let label = $derived(active ? 'Pressed !!!' : 'longpress me');
</script>

<Button
    size="4"
    {variant}
    {@attach longPress({
        onLongPressStart: () => (active = true),
        onLongPressEnd: () => (active = false)
    })}
>
    {label}
</Button>
