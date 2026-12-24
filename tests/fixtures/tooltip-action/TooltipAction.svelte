<script lang="ts">
  import { tooltip } from '#lib';

  const text = 'A long tooltip that has to wrap or move to stay inside a narrow viewport';
</script>

<button type="button" class="side" use:tooltip={{ text, position: 'right' }}>Side</button>
<button type="button" class="above" use:tooltip={{ text, classes: 'narrow-tip' }}>Sized</button>
<button type="button" class="below" use:tooltip={{ text, classes: 'wide-tip', position: 'bottom' }}>
  Wide
</button>

<style>
  button {
    position: fixed;
    left: 150px;
    width: 40px;
    padding: 0;
  }

  .side {
    top: 100px;
  }

  .above {
    top: 300px;
  }

  .below {
    top: 400px;
  }

  :global(.narrow-tip) {
    width: 120px;
  }

  :global(.wide-tip) {
    --tooltip-max-width: 600px;
  }
</style>
