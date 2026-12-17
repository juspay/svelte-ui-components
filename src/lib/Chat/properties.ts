import type { Snippet } from 'svelte';
import type { ChatMessageData, ChatToolStatus } from './types';
import type { ChatMessageFeedback } from '../ChatMessage/properties';
import type { ChatMessageListProperties } from '../ChatMessageList/properties';
import type { ChatSuggestion } from '../ChatSuggestions/properties';

export type ChatProperties = OptionalChatProperties & ChatEventProperties & MandatoryChatProperties;

export type MandatoryChatProperties = {
  messages: ChatMessageData[];
};

export type OptionalChatProperties = {
  value?: string;
  title?: string;
  subtitle?: string;
  image?: string;
  imageAlt?: string;
  placeholder?: string;
  disabled?: boolean;
  streaming?: boolean;
  recording?: boolean;
  autoscroll?: boolean;
  scrollPolicy?: ChatMessageListProperties['scrollPolicy'];
  pinHold?: ChatMessageListProperties['pinHold'];
  hideScrollbar?: ChatMessageListProperties['hideScrollbar'];
  jump?: ChatMessageListProperties['jump'];
  jumpLabel?: ChatMessageListProperties['jumpLabel'];
  /** Transcript name; defaults to the chat title plus `messages`, or `Conversation messages`. */
  messageListLabel?: ChatMessageListProperties['ariaLabel'];
  jumpIcon?: ChatMessageListProperties['jumpIcon'];
  toolStatus?: ChatToolStatus | null;
  suggestions?: ChatSuggestion[];
  attachments?: File[];
  accept?: string;
  multiple?: boolean;
  allowCopy?: boolean;
  closeLabel?: string;
  showClose?: boolean;
  headerAvatar?: Snippet;
  headerActions?: Snippet;
  headerContent?: Snippet;
  message?: Snippet<[ChatMessageData]>;
  /** Per-message bubble body, threaded through to ChatMessageList's `messageBody`. */
  messageBody?: Snippet<[ChatMessageData]>;
  messageAttachments?: Snippet<[ChatMessageData]>;
  empty?: Snippet;
  composerLeading?: Snippet;
  sendIcon?: Snippet;
  stopIcon?: Snippet;
  voiceIcon?: Snippet;
  attachIcon?: Snippet;
  testId?: string;
  classes?: string;
};

export type ChatEventProperties = {
  onsend?: (value: string, attachments: File[]) => void;
  /** @deprecated Use `onsend` instead. */
  onSend?: (value: string, attachments: File[]) => void;
  onsuggestion?: (value: string, index: number) => void;
  /** @deprecated Use `onsuggestion` instead. */
  onSuggestion?: (value: string, index: number) => void;
  onclose?: () => void;
  /** @deprecated Use `onclose` instead. */
  onClose?: () => void;
  onstop?: () => void;
  /** @deprecated Use `onstop` instead. */
  onStop?: () => void;
  onvoice?: () => void;
  /** @deprecated Use `onvoice` instead. */
  onVoice?: () => void;
  onattach?: (files: File[]) => void;
  /** @deprecated Use `onattach` instead. */
  onAttach?: (files: File[]) => void;
  onretry?: () => void;
  /** @deprecated Use `onretry` instead. */
  onRetry?: () => void;
  onfeedback?: (value: ChatMessageFeedback, message: ChatMessageData) => void;
  /** @deprecated Use `onfeedback` instead. */
  onFeedback?: (value: ChatMessageFeedback, message: ChatMessageData) => void;
  onscrollstate?: ChatMessageListProperties['onscrollstate'];
};
