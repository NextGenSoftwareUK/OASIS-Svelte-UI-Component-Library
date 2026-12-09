<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import {
    messagingFromClient, createMessagingView,
    type MessagingController, type MessagingView, type MessagingViewOptions
  } from '@oasisomniverse/web4-api/messaging';
  import type { OASISClientLike, OASISMessagingController } from '../stores/oasisMessaging';

  /** A signed-in OASISClient. Omit when passing a shared `controller`. */
  export let client: OASISClientLike | undefined = undefined;
  export let controller: MessagingController | undefined = undefined;
  export let avatarId: string | undefined = undefined;
  export let theme: MessagingViewOptions['theme'] = 'oasis';
  export let resolveName: MessagingViewOptions['resolveName'] = undefined;
  export let initialConversationId: string | undefined = undefined;
  export let allowNewConversations = true;
  export let placeholder: string | undefined = undefined;
  /** End-to-end encryption when this component creates its own controller. */
  export let encryption: 'off' | 'whenAvailable' | 'required' | undefined = undefined;
  /** The Verify screen for comparing safety numbers in encrypted direct chats. */
  export let showSafetyNumbers = true;

  let host: HTMLElement;
  let owned: OASISMessagingController | null = null;
  let view: MessagingView | null = null;

  onMount(() => {
    let active = controller;
    if (!active) {
      const id = avatarId || client?.auth?.getSession?.()?.avatarId;
      if (!client || !id) return;
      owned = messagingFromClient(client, id, { encryption }) as OASISMessagingController;
      void owned.start();
      active = owned;
    }
    view = createMessagingView(host, active, { theme, resolveName, initialConversationId, allowNewConversations, placeholder, showSafetyNumbers });
  });

  onDestroy(() => { view?.destroy(); owned?.dispose(); });
</script>

<div bind:this={host} style="height: 100%; min-height: 360px"></div>
