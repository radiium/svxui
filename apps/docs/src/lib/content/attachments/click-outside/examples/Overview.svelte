<script lang="ts">
    import { Panel, clickOutside } from 'svxui';

    let count = $state(0);
</script>

count: {count}
<Panel
    outline
    variant="clear"
    p="9"
    {@attach clickOutside({
        onClickOutside: () => count++
    })}
>
    click outside of me
</Panel>
