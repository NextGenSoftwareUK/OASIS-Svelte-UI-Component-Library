// @vitest-environment jsdom
import { flushSync, mount, unmount, type Component } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@oasisomniverse/web4-api/messaging', () => {
  const state = { connection: 'offline', conversations: [], messages: {}, typing: {}, pendingCount: 0, authRequired: false };
  return {
    messagingFromClient: vi.fn(() => ({
      start: vi.fn(),
      dispose: vi.fn(),
      subscribe: vi.fn((listener: (s: typeof state) => void) => { listener(state); return () => {}; }),
      getState: () => state
    })),
    createMessagingView: vi.fn(() => ({ destroy: vi.fn() }))
  };
});

import { messagingFromClient } from '@oasisomniverse/web4-api/messaging';
import { createOASISMessaging, type OASISClientLike } from '../src/stores/oasisMessaging';
import OASISMessaging from '../src/components/OASISMessaging.svelte';
import OASISChatWidget from '../src/components/OASISChatWidget.svelte';

const client: OASISClientLike = {
  http: { baseUrl: 'https://api.example.test' },
  tokenStore: { getToken: () => 'jwt' },
  auth: { getSession: () => ({ avatarId: 'avatar-1' }) }
};

const cleanups: (() => void)[] = [];
function render(component: Component<any>, props: Record<string, unknown>) {
  const target = document.createElement('div');
  document.body.appendChild(target);
  const instance = mount(component, { target, props });
  flushSync();
  cleanups.push(() => { unmount(instance); target.remove(); });
}

afterEach(() => {
  while (cleanups.length) cleanups.pop()!();
  vi.mocked(messagingFromClient).mockClear();
});

describe('messaging components: end-to-end encryption', () => {
  for (const [name, component] of [['<OASISMessaging>', OASISMessaging], ['<OASISChatWidget>', OASISChatWidget]] as const) {
    it(`${name} creates its controller with encryption 'required' by default`, () => {
      render(component as Component<any>, { client });
      expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'required' });
    });

    it(`${name} passes an explicit opt-out through`, () => {
      render(component as Component<any>, { client, encryption: 'off' });
      expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'off' });
    });
  }

  it("createOASISMessaging uses encryption 'required' by default", () => {
    createOASISMessaging(client).dispose();
    expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'required' });
  });

  it('createOASISMessaging passes an explicit opt-out through', () => {
    createOASISMessaging(client, undefined, { encryption: 'off' }).dispose();
    expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'off' });
  });
});
