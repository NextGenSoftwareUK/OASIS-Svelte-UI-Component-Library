<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { MessagingViewOptions } from '@oasisomniverse/web4-api/messaging';
  import OASISMessaging from './OASISMessaging.svelte';
  import { createOASISMessaging, type OASISClientLike } from '../stores/oasisMessaging';
  import type { OASISMessagingEncryption } from '../stores/messagingEncryption';

  export let client: OASISClientLike;
  export let avatarId: string | undefined = undefined;
  /** End-to-end encryption: 'required' (default), 'whenAvailable', or 'off' (local tests only). */
  export let encryption: OASISMessagingEncryption | undefined = undefined;
  export let position: 'bottom-right' | 'bottom-left' = 'bottom-right';
  export let defaultOpen = false;
  export let theme: MessagingViewOptions['theme'] = 'oasis';
  export let resolveName: MessagingViewOptions['resolveName'] = undefined;

  let open = defaultOpen;
  let unread = 0;
  const { controller, state, dispose } = createOASISMessaging(client, avatarId, { encryption });
  const unsubscribe = state.subscribe((s) => { unread = s.conversations.reduce((n, c) => n + c.unreadCount, 0); });
  onDestroy(() => { unsubscribe(); dispose(); });
</script>

<div class="oasis-chat-widget" style="position: fixed; bottom: 16px; z-index: 1000; {position === 'bottom-left' ? 'left' : 'right'}: 16px">
  {#if open}
    <div style="width: min(380px, calc(100vw - 32px)); height: min(520px, 70vh); margin-bottom: 8px">
      <OASISMessaging {controller} {theme} {resolveName} />
    </div>
  {/if}
  <button type="button" aria-label={open ? 'Close chat' : `Open chat${unread ? `, ${unread} unread` : ''}`}
    style="width: 52px; height: 52px; border-radius: 26px; border: 0; background: #00c8ff; color: #04121f; font-size: 22px; cursor: pointer; position: relative"
    on:click={() => (open = !open)}>
    💬
    {#if unread > 0 && !open}
      <span style="position: absolute; top: -4px; right: -4px; background: #ff4d6d; color: #fff; border-radius: 10px; font-size: 12px; padding: 0 6px">{unread}</span>
    {/if}
  </button>
</div>
