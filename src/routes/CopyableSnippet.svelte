<script lang="ts">
  import Snippet from '#lib/Snippet/Snippet.svelte';

  let {
    text,
    multiline = false,
    prompt = '$'
  }: { text: string; multiline?: boolean; prompt?: string } = $props();
  let copyFailed = $state(false);
</script>

<p role="status" class="copy-status">
  {copyFailed ? 'Could not copy to the clipboard. Select the text to copy it manually.' : ''}
</p>
<Snippet
  {text}
  {multiline}
  {prompt}
  showCopyButton
  oncopy={() => (copyFailed = false)}
  onerror={() => (copyFailed = true)}
/>

<style>
  .copy-status:not(:empty) {
    margin-block-end: 0.5rem;
  }
</style>
