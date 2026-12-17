import type { Snippet } from 'svelte';

export type GalleryView = 'grid' | 'list';

export type GalleryImage = {
  src: string;
  alt: string;
  thumbnail?: string;
  fallback?: string;
  caption?: string;
};

export type GalleryProperties = MandatoryGalleryProperties &
  OptionalGalleryProperties &
  GalleryEventProperties;

export type MandatoryGalleryProperties = {
  images: GalleryImage[];
};

export type OptionalGalleryProperties = {
  view?: GalleryView;
  open?: boolean;
  activeIndex?: number;
  enableLightbox?: boolean;
  loop?: boolean;
  showCounter?: boolean;
  showCaption?: boolean;
  previousIcon?: Snippet;
  nextIcon?: Snippet;
  closeIcon?: Snippet;
  editIcon?: Snippet;
  deleteIcon?: Snippet;
  itemFooter?: Snippet<[GalleryImage, number]>;
  testId?: string;
  classes?: string;
  /**
   * Duration (ms) of the lightbox's `fade` transition, used whenever the
   * `--gallery-lightbox-transition-duration` CSS token (and its
   * `--duration-base` / `--motion-duration` fallbacks) resolve to nothing.
   * A transition directive's parameters are plain JS, so `Gallery.svelte`
   * bridges the token chain in via `getComputedStyle` — same shape as
   * Toast's `inAnimationDuration`/`outAnimationDuration`. Defaults to the
   * library's existing 200ms so omitting it renders identically to before.
   */
  lightboxTransitionDuration?: number | null;
};

export type GalleryEventProperties = {
  onimageclick?: (index: number, event: MouseEvent) => void;
  /** @deprecated Use `onimageclick` instead. */
  onImageClick?: (index: number, event: MouseEvent) => void;
  oneditclick?: (index: number, event: MouseEvent) => void;
  /** @deprecated Use `oneditclick` instead. */
  onEditClick?: (index: number, event: MouseEvent) => void;
  ondeleteclick?: (index: number, event: MouseEvent) => void;
  /** @deprecated Use `ondeleteclick` instead. */
  onDeleteClick?: (index: number, event: MouseEvent) => void;
  onopen?: (index: number) => void;
  /** @deprecated Use `onopen` instead. */
  onOpen?: (index: number) => void;
  onclose?: () => void;
  /** @deprecated Use `onclose` instead. */
  onDismiss?: () => void;
  onchange?: (index: number) => void;
  /** @deprecated Use `onchange` instead. */
  onIndexChange?: (index: number) => void;
  onkeydown?: (event: KeyboardEvent) => void;
};
