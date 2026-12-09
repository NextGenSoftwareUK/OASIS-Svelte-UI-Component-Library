import { readable, type Readable } from 'svelte/store';
import { messagingFromClient, type MessagingController, type MessagingState } from '@oasisomniverse/web4-api/messaging';
import { messagingEncryption, type OASISMessagingEncryption } from './messagingEncryption';

/** Structural view of a signed-in `OASISClient` from `@oasisomniverse/web4-api`. */
export interface OASISClientLike {
  http: { baseUrl: string };
  tokenStore: { getToken(): string | null };
  auth?: { getSession?: () => { avatarId?: string } | null | undefined };
}

export type OASISMessagingController = MessagingController & { dispose(): void };

/** Svelte store over a messaging controller's state. */
export function oasisMessagingState(controller: MessagingController): Readable<MessagingState> {
  return readable(controller.getState(), (set) => controller.subscribe(set));
}

/**
 * Creates a started, offline-first controller plus its state store for the signed-in avatar (OASIS SSO / HerzID).
 * Call `dispose()` from `onDestroy`. Pass `controller` to <OASISMessaging> / <OASISChatWidget> to share it.
 * End-to-end encryption is 'required' unless `options.encryption` is 'whenAvailable' or 'off' (local tests only).
 */
export function createOASISMessaging(client: OASISClientLike, avatarId?: string, options: { encryption?: OASISMessagingEncryption } = {}) {
  const id = avatarId || client.auth?.getSession?.()?.avatarId;
  if (!id) throw new Error('createOASISMessaging needs a signed-in client or an avatarId.');
  const controller = messagingFromClient(client, id, { encryption: messagingEncryption(options.encryption) }) as OASISMessagingController;
  void controller.start();
  return { controller, state: oasisMessagingState(controller), dispose: () => controller.dispose() };
}
