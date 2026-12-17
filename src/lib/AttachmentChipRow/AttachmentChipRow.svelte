<script lang="ts">
  import Button from '../Button/Button.svelte';
  import Img from '../Img/Img.svelte';
  import Scroller from '../Scroller/Scroller.svelte';
  import { tooltip } from '../Tooltip/tooltip-action';
  import type { AttachmentChipRowProperties } from './properties';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  /**
   * The pending-attachment strip above a chat composer: image thumbnails, video
   * poster tiles (with a play badge) and file tiles, each with a floating remove
   * button, scrolling horizontally when they overflow. Renders NOTHING while
   * there are no attachments.
   */
  let {
    images = [],
    files = [],
    videos = [],
    onremoveimage: onremoveimageProp,
    onRemoveImage: onRemoveImageLegacy,
    onremovefile: onremovefileProp,
    onRemoveFile: onRemoveFileLegacy,
    onremovevideo: onremovevideoProp,
    onRemoveVideo: onRemoveVideoLegacy,
    onopenimage: onopenimageProp,
    onOpenImage: onOpenImageLegacy,
    onopenvideo: onopenvideoProp,
    onOpenVideo: onOpenVideoLegacy,
    onopenfile: onopenfileProp,
    onOpenFile: onOpenFileLegacy,
    imageTooltip,
    videoTooltip,
    removeIcon,
    fileIcon,
    testId,
    classes,
    ariaLabel = 'Pending attachments'
  }: AttachmentChipRowProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onremoveimage = $derived(
    resolveDeprecatedProp(
      'AttachmentChipRow',
      'onRemoveImage',
      'onremoveimage',
      onRemoveImageLegacy,
      onremoveimageProp
    )
  );
  const onremovefile = $derived(
    resolveDeprecatedProp(
      'AttachmentChipRow',
      'onRemoveFile',
      'onremovefile',
      onRemoveFileLegacy,
      onremovefileProp
    )
  );
  const onremovevideo = $derived(
    resolveDeprecatedProp(
      'AttachmentChipRow',
      'onRemoveVideo',
      'onremovevideo',
      onRemoveVideoLegacy,
      onremovevideoProp
    )
  );
  const onopenimage = $derived(
    resolveDeprecatedProp(
      'AttachmentChipRow',
      'onOpenImage',
      'onopenimage',
      onOpenImageLegacy,
      onopenimageProp
    )
  );
  const onopenvideo = $derived(
    resolveDeprecatedProp(
      'AttachmentChipRow',
      'onOpenVideo',
      'onopenvideo',
      onOpenVideoLegacy,
      onopenvideoProp
    )
  );
  const onopenfile = $derived(
    resolveDeprecatedProp(
      'AttachmentChipRow',
      'onOpenFile',
      'onopenfile',
      onOpenFileLegacy,
      onopenfileProp
    )
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(
      onremoveimage,
      onremovefile,
      onremovevideo,
      onopenimage,
      onopenvideo,
      onopenfile
    );
  });

  function filenameHint(node: HTMLElement, filename: string) {
    const hint = tooltip(node, { text: filename, position: 'top' });
    const listeners = new AbortController();
    const { signal } = listeners;
    let origin: PointerEvent | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let held = false;

    function cancelHold() {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      origin = null;
    }

    // A short tap still opens the file. Holding to inspect the filename must
    // not also invoke the open action, and starting a scroll cancels the hold.
    node.addEventListener(
      'pointerdown',
      (event) => {
        cancelHold();
        held = false;
        if (event.pointerType !== 'touch' || !event.isPrimary) {
          return;
        }
        origin = event;
        timer = setTimeout(() => {
          held = true;
          node.focus({ preventScroll: true });
        }, 500);
      },
      { signal }
    );
    node.addEventListener(
      'pointermove',
      (event) => {
        if (
          origin !== null &&
          Math.hypot(event.clientX - origin.clientX, event.clientY - origin.clientY) > 8
        ) {
          cancelHold();
        }
      },
      { signal }
    );
    node.addEventListener('pointerup', cancelHold, { signal });
    node.addEventListener('pointercancel', cancelHold, { signal });
    node.addEventListener(
      'contextmenu',
      (event) => {
        if (origin !== null || held) {
          event.preventDefault();
        }
      },
      { signal }
    );
    node.addEventListener(
      'click',
      (event) => {
        if (held && event.detail > 0) {
          held = false;
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      { capture: true, signal }
    );

    return {
      update: (text: string) => hint.update({ text, position: 'top' }),
      destroy: () => {
        cancelHold();
        listeners.abort();
        hint.destroy();
      }
    };
  }
</script>

{#if images.length > 0 || videos.length > 0 || files.length > 0}
  <Scroller
    direction="horizontal"
    {ariaLabel}
    showArrows={false}
    hideScrollbar={false}
    showGradient={false}
    classes={`attachment-chip-row ${classes ?? ''}`}
    {testId}
  >
    {#each images as image, index (image.id)}
      <div
        class="chip"
        data-pw={typeof testId === 'string' ? `${testId}-image-${image.id}` : null}
        testID={typeof testId === 'string' ? `${testId}-image-${image.id}` : null}
      >
        <svelte:element
          this={typeof onopenimage === 'function' ? 'button' : 'div'}
          type={typeof onopenimage === 'function' ? 'button' : null}
          role={typeof onopenimage === 'function' ? 'button' : null}
          aria-label={typeof onopenimage === 'function'
            ? `Open ${image.filename ?? 'image'}`
            : null}
          class="thumb"
          class:openable={typeof onopenimage === 'function'}
          onclick={typeof onopenimage === 'function' ? () => onopenimage(image) : null}
          use:tooltip={{
            text: typeof imageTooltip === 'function' ? imageTooltip(image) : '',
            position: 'top'
          }}
        >
          <Img src={image.thumbnailData} alt={image.filename ?? 'Uploaded image'} fallback="" />
        </svelte:element>
        {#if typeof onremoveimage === 'function'}
          <div class="remove-wrap">
            <Button
              variant="secondary"
              iconOnly={true}
              ariaLabel={`Remove ${image.filename?.trim() || `image ${index + 1} of ${images.length}`}`}
              testId={testId && `${testId}-remove-image-${image.id}`}
              onclick={() => onremoveimage(image.id)}
            >
              {#snippet icon()}
                {#if removeIcon}
                  {@render removeIcon()}
                {:else}
                  <svg class="cross" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M4 4l8 8m0-8l-8 8"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                    />
                  </svg>
                {/if}
              {/snippet}
            </Button>
          </div>
        {/if}
      </div>
    {/each}
    {#each videos as video, index (video.id)}
      <div
        class="chip"
        data-pw={typeof testId === 'string' ? `${testId}-video-${video.id}` : null}
        testID={typeof testId === 'string' ? `${testId}-video-${video.id}` : null}
      >
        <svelte:element
          this={typeof onopenvideo === 'function' ? 'button' : 'div'}
          type={typeof onopenvideo === 'function' ? 'button' : null}
          role={typeof onopenvideo === 'function' ? 'button' : null}
          aria-label={typeof onopenvideo === 'function'
            ? `Play ${video.filename ?? 'video'}`
            : null}
          class="thumb video-tile"
          class:openable={typeof onopenvideo === 'function'}
          onclick={typeof onopenvideo === 'function' ? () => onopenvideo(video) : null}
          use:tooltip={{
            text: typeof videoTooltip === 'function' ? videoTooltip(video) : '',
            position: 'top'
          }}
        >
          {#if typeof video.thumbnailData === 'string' && video.thumbnailData.length > 0}
            <Img src={video.thumbnailData} alt={video.filename ?? 'Video attachment'} fallback="" />
          {/if}
          <span class="play-badge" aria-hidden="true">
            <svg class="play-glyph" viewBox="0 0 16 16" fill="none">
              <path d="M6 4.5v7l5.5-3.5z" fill="currentColor" />
            </svg>
          </span>
        </svelte:element>
        {#if typeof onremovevideo === 'function'}
          <div class="remove-wrap">
            <Button
              variant="secondary"
              iconOnly={true}
              ariaLabel={`Remove ${video.filename?.trim() || `video ${index + 1} of ${videos.length}`}`}
              testId={testId && `${testId}-remove-video-${video.id}`}
              onclick={() => onremovevideo(video.id)}
            >
              {#snippet icon()}
                {#if removeIcon}
                  {@render removeIcon()}
                {:else}
                  <svg class="cross" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M4 4l8 8m0-8l-8 8"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                    />
                  </svg>
                {/if}
              {/snippet}
            </Button>
          </div>
        {/if}
      </div>
    {/each}
    {#each files as file, index (file.id)}
      <div
        class="chip"
        data-pw={typeof testId === 'string' ? `${testId}-file-${file.id}` : null}
        testID={typeof testId === 'string' ? `${testId}-file-${file.id}` : null}
      >
        <svelte:element
          this={typeof onopenfile === 'function' ? 'button' : 'div'}
          type={typeof onopenfile === 'function' ? 'button' : null}
          role={typeof onopenfile === 'function' ? 'button' : 'group'}
          tabindex={typeof onopenfile === 'function' ? null : -1}
          aria-label={typeof onopenfile === 'function' ? `Open ${file.filename}` : null}
          class="thumb file-tile"
          use:filenameHint={file.filename}
          class:openable={typeof onopenfile === 'function'}
          onclick={typeof onopenfile === 'function' ? () => onopenfile(file) : null}
        >
          {#if fileIcon}
            {@render fileIcon()}
          {:else}
            <svg class="file-glyph" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"
                fill="currentColor"
              />
              <path
                d="M14 2v6h6"
                stroke="var(--attachment-chip-row-file-glyph-fold-color, #ffffff)"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
            </svg>
          {/if}
          <div class="file-info">
            <span class="file-name"><bdi>{file.filename}</bdi></span>
          </div>
        </svelte:element>
        {#if typeof onremovefile === 'function'}
          <div class="remove-wrap">
            <Button
              variant="secondary"
              iconOnly={true}
              ariaLabel={`Remove ${file.filename.trim() || `file ${index + 1} of ${files.length}`}`}
              testId={testId && `${testId}-remove-file-${file.id}`}
              onclick={() => onremovefile(file.id)}
            >
              {#snippet icon()}
                {#if removeIcon}
                  {@render removeIcon()}
                {:else}
                  <svg class="cross" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M4 4l8 8m0-8l-8 8"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                    />
                  </svg>
                {/if}
              {/snippet}
            </Button>
          </div>
        {/if}
      </div>
    {/each}
  </Scroller>
{/if}

<style>
  /* Keyed on a component-namespaced class passed to the Scroller root — the Scroller is
     this component's own root, so there is no scoped ancestor to hang the rule on. */
  :global(.attachment-chip-row) {
    --scroller-gap: var(--attachment-chip-row-gap, 0.5rem);
  }

  .chip {
    position: relative;
    flex-shrink: 0;

    /* Top/right padding is the room the floating remove button straddles into — it
       keeps the button inside the chip's own box, so a clipping ancestor (the
       Scroller viewport, a composer strip) can never cut it off. */
    padding-top: var(--attachment-chip-row-chip-padding-top, 0.25rem);
    padding-right: var(--attachment-chip-row-chip-padding-right, 0.25rem);
  }

  .thumb {
    display: block;
    width: var(--attachment-chip-row-chip-size, 4.5rem);
    height: var(--attachment-chip-row-chip-size, 4.5rem);
    padding: 0;
    border: 0;
    border-radius: var(--attachment-chip-row-chip-border-radius, 0.5rem);
    background-color: var(--attachment-chip-row-chip-background, #ffffff);
    overflow: hidden;
  }

  button.thumb {
    cursor: pointer;
    font: inherit;
    color: inherit;
    text-align: inherit;
  }

  .thumb :global(img) {
    width: var(--attachment-chip-row-thumb-img-width, 100%);
    height: var(--attachment-chip-row-thumb-img-height, 100%);
    object-fit: var(--attachment-chip-row-thumb-img-fit, cover);
  }

  .remove-wrap {
    position: absolute;
    top: var(--attachment-chip-row-remove-offset, 0);
    right: var(--attachment-chip-row-remove-offset, 0);
    --button-width: max(24px, var(--attachment-chip-row-remove-size, 1.25rem));
    --button-height: max(24px, var(--attachment-chip-row-remove-size, 1.25rem));
    --button-min-width: 24px;
    --button-padding: 0;
    --button-border-radius: var(--attachment-chip-row-remove-border-radius, 999px);

    /* Self-contained colors, readable on both themes: a dark disc with a white
       glyph and a white ring — never inherited from the ambient --button-* scope,
       which flips with the host theme and can go dark-on-dark. */
    --button-color: var(--attachment-chip-row-remove-background, #18181b);
    --button-text-color: var(--attachment-chip-row-remove-color, #ffffff);
    --button-hover-color: var(--attachment-chip-row-remove-hover-background, #3f3f46);
    --button-border: var(--attachment-chip-row-remove-ring, 1.5px solid #ffffff);
    --button-hover-border: var(--attachment-chip-row-remove-ring, 1.5px solid #ffffff);
    --button-box-shadow: var(--attachment-chip-row-remove-box-shadow, 0 1px 3px rgb(0 0 0 / 30%));
  }

  .cross {
    width: var(--attachment-chip-row-remove-glyph-size, 0.625rem);
    height: var(--attachment-chip-row-remove-glyph-size, 0.625rem);
  }

  .video-tile {
    position: relative;
    background-color: var(--attachment-chip-row-video-tile-background, #18181b);
  }

  .play-badge {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }

  .play-glyph {
    width: var(--attachment-chip-row-play-glyph-size, 1.25rem);
    height: var(--attachment-chip-row-play-glyph-size, 1.25rem);
    color: var(--attachment-chip-row-play-glyph-color, #ffffff);
    filter: var(--attachment-chip-row-play-glyph-shadow, drop-shadow(0 1px 2px rgb(0 0 0 / 45%)));
  }

  .file-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--attachment-chip-row-file-tile-gap, 0.25rem);
    padding: var(--attachment-chip-row-file-tile-padding, 0.25rem 2px);
    background-color: var(--attachment-chip-row-file-tile-background, #ededed);
    border: var(--attachment-chip-row-file-tile-border, 1px solid #e1e1e1);
    box-shadow: var(--attachment-chip-row-file-tile-box-shadow, 0 2px 0.25rem rgb(0 0 0 / 10%));
    box-sizing: border-box;
  }

  .file-glyph {
    width: var(--attachment-chip-row-file-glyph-size, 1.5rem);
    height: var(--attachment-chip-row-file-glyph-size, 1.5rem);
    color: var(--attachment-chip-row-file-glyph-color, #858585);
    flex-shrink: 0;
  }

  .file-info {
    width: 100%;
    text-align: center;
    min-width: 0;
  }

  .file-name {
    /* Clip the start of the filename so its suffix stays visible. The bdi
       preserves the filename's own reading direction. */
    display: block;
    direction: rtl;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
    font-size: var(--attachment-chip-row-file-name-font-size, 0.75rem);
    font-weight: var(--attachment-chip-row-file-name-font-weight, 400);
    letter-spacing: var(--attachment-chip-row-file-name-letter-spacing, normal);
    line-height: var(--attachment-chip-row-file-name-line-height, 1.25rem);
    color: var(--attachment-chip-row-file-name-color, #52525b);
  }

  @media (width <= 767px) {
    .remove-wrap {
      --button-width: max(24px, var(--attachment-chip-row-remove-size, 1.125rem));
      --button-height: max(24px, var(--attachment-chip-row-remove-size, 1.125rem));
    }
  }
</style>
