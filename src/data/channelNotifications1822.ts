
import AsyncStorage from '@react-native-async-storage/async-storage';

// Each channel has its own notification setting.
export function channelMuteKey1822(
  channelId: string
): string {
  return `@telegram_1822_channel_muted_${channelId}_v1`;
}

// Load notification preferences for several channels.
export async function loadChannelMuteOverrides1822(
  channelIds: string[]
): Promise<Map<string, boolean>> {
  const uniqueIds = Array.from(new Set(channelIds));
  const result = new Map<string, boolean>();

  if (uniqueIds.length === 0) return result;

  const pairs = await AsyncStorage.multiGet(
    uniqueIds.map(channelMuteKey1822)
  );

  pairs.forEach(([, value], index) => {
    if (value === 'true') {
      result.set(uniqueIds[index], true);
    }

    if (value === 'false') {
      result.set(uniqueIds[index], false);
    }
  });

  return result;
}

// Load the muted state of a single channel.
export async function loadChannelMuted1822(
  channelId: string,
  fallback: boolean
): Promise<boolean> {
  const value = await AsyncStorage.getItem(
    channelMuteKey1822(channelId)
  );

  if (value === 'true') return true;
  if (value === 'false') return false;

  return fallback;
}

// Save the muted state of a single channel.
export async function saveChannelMuted1822(
  channelId: string,
  muted: boolean
): Promise<void> {
  await AsyncStorage.setItem(
    channelMuteKey1822(channelId),
    String(muted)
  );
}
