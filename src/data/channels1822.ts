
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Conversation1822 } from './conversations1822';

export type CreatedChannel1822 = {
  id: string;
  name: string;
  description: string;
  isPublic: boolean;
  createdAt: string;
};

const CHANNELS_KEY =
  '@telegram_1822_created_channels_v1';

function isCreatedChannel(
  value: unknown
): value is CreatedChannel1822 {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value)
  ) {
    return false;
  }

  const channel = value as Record<string, unknown>;

  return (
    typeof channel.id === 'string' &&
    channel.id.startsWith('channel-1822-') &&
    typeof channel.name === 'string' &&
    channel.name.trim().length > 0 &&
    typeof channel.description === 'string' &&
    typeof channel.isPublic === 'boolean' &&
    typeof channel.createdAt === 'string'
  );
}

// Load saved channels.
export async function loadCreatedChannels1822():
  Promise<CreatedChannel1822[]> {

  const raw = await AsyncStorage.getItem(CHANNELS_KEY);

  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed.filter(isCreatedChannel)
      : [];
  } catch (error) {
    console.warn('Could not read channels:', error);
    return [];
  }
}

// Create a channel and save it locally.
export async function createChannel1822(
  name: string,
  description: string,
  isPublic: boolean
): Promise<CreatedChannel1822> {

  const cleanName = name.trim();

  if (!cleanName) {
    throw new Error('Channel name is required.');
  }

  const channel: CreatedChannel1822 = {
    id: `channel-1822-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`,
    name: cleanName,
    description: description.trim(),
    isPublic,
    createdAt: new Date().toISOString(),
  };

  const existing = await loadCreatedChannels1822();

  await AsyncStorage.setItem(
    CHANNELS_KEY,
    JSON.stringify([channel, ...existing])
  );

  return channel;
}

// Convert a channel into an Inbox conversation.
export function channelToConversation1822(
  channel: CreatedChannel1822
): Conversation1822 {

  const initials =
    channel.name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase() || 'CH';

  return {
    id: channel.id,
    name: channel.name,
    preview:
      channel.description ||
      'New channel · No posts yet',
    time: '',
    initials,
    avatarColor: '#45A8A5',
    kind: 'channel',
    unread: 0,
    pinned: false,
    muted: false,
    outgoing: false,
  };
}
