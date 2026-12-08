<script lang="ts">
  import { createRawSnippet } from 'svelte';
  import Modal from '#lib/Modal/Modal.svelte';
  import { setModalDefaults } from '#lib/Modal/modalDefaults.js';
  import type { ScrollContainer } from '#lib/types.js';

  let { root, own }: { root: HTMLElement; own?: { scrollContainer: ScrollContainer } } = $props();

  // A layout would do this once; every Modal below it then needs no scrollContainer of its own.
  setModalDefaults({ scrollContainer: () => root });

  const content = createRawSnippet(() => ({ render: () => '<p>Body</p>' }));
</script>

<Modal {content} {...own} />
