import type { TabMessageListenerType } from './types';

/** Messages to the visitor's other tabs (a channel does not deliver to its own tab). */
export const createTabChannel = <MessageType>(name: string) => {
  const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(name);

  return {
    announce: (message: MessageType) => {
      channel?.postMessage(message);
    },
    subscribe: (listener: TabMessageListenerType<MessageType>) => {
      const handleMessage = (event: MessageEvent<MessageType>) => listener(event.data);

      channel?.addEventListener('message', handleMessage);

      return () => channel?.removeEventListener('message', handleMessage);
    },
  };
};
