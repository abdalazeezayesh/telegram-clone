
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Conversation1822 } from './conversations1822';

export type CreatedGroup1822 = {
  id: string;
  name: string;
  memberIds: string[];
  createdAt: string;
};

const GROUPS_KEY =
  '@telegram_1822_created_groups_v1';

function isGroup(
  value: unknown
): value is CreatedGroup1822 {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value)
  ) {
    return false;
  }

  const group = value as Record<string, unknown>;

  return (
    typeof group.id === 'string' &&
    group.id.startsWith('group-1822-') &&
    typeof group.name === 'string' &&
    group.name.trim().length > 0 &&
    Array.isArray(group.memberIds) &&
    group.memberIds.length > 0 &&
    group.memberIds.every(
      (id) => typeof id === 'string'
    ) &&
    typeof group.createdAt === 'string'
  );
}

export async function loadCreatedGroups1822():
  Promise<CreatedGroup1822[]> {
  const raw = await AsyncStorage.getItem(GROUPS_KEY);

  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed.filter(isGroup)
      : [];
  } catch (error) {
    console.warn(
      'Could not read created groups:',
      error
    );
    return [];
  }
}

export async function createGroup1822(
  name: string,
  memberIds: string[]
): Promise<CreatedGroup1822> {
  const cleanName = name.trim();
  const distinctIds = Array.from(
    new Set(memberIds)
  );

  if (!cleanName || distinctIds.length === 0) {
    throw new Error(
      'A group name and at least one member are required.'
    );
  }

  const group: CreatedGroup1822 = {
    id: `group-1822-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`,
    name: cleanName,
    memberIds: distinctIds,
    createdAt: new Date().toISOString(),
  };

  const existing =
    await loadCreatedGroups1822();

  await AsyncStorage.setItem(
    GROUPS_KEY,
    JSON.stringify([group, ...existing])
  );

  return group;
}

export function groupToConversation1822(
  group: CreatedGroup1822
): Conversation1822 {
  const initials =
    group.name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase() || 'G';

  return {
    id: group.id,
    name: group.name,
    preview: `${group.memberIds.length + 1} members · New group`,
    time: '',
    initials,
    avatarColor: '#229ED9',
    kind: 'group',
    unread: 0,
    pinned: false,
    muted: false,
    outgoing: false,
  };
}

// Group notification settings.
// Each group gets its own AsyncStorage key.

export function groupMuteKey1822(
  groupId: string
): string {
  return `@telegram_1822_group_muted_${groupId}_v1`;
}

export async function loadGroupMuteOverrides1822(
  groupIds: string[]
): Promise<Map<string, boolean>> {
  const ids = [...new Set(groupIds)];
  const overrides = new Map<string, boolean>();

  if (ids.length === 0) return overrides;

  const values = await AsyncStorage.multiGet(
    ids.map(groupMuteKey1822)
  );

  values.forEach(([, value], index) => {
    if (value === 'true') {
      overrides.set(ids[index], true);
    }

    if (value === 'false') {
      overrides.set(ids[index], false);
    }
  });

  return overrides;
}

export async function loadGroupMuted1822(
  groupId: string,
  fallback: boolean
): Promise<boolean> {
  const value = await AsyncStorage.getItem(
    groupMuteKey1822(groupId)
  );

  if (value === 'true') return true;
  if (value === 'false') return false;

  return fallback;
}

export async function saveGroupMuted1822(
  groupId: string,
  muted: boolean
): Promise<void> {
  await AsyncStorage.setItem(
    groupMuteKey1822(groupId),
    String(muted)
  );
}
