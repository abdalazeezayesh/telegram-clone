
import {
    initialConversations1822,
} from './conversations1822';

export type Contact1822 = {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  isOnline: boolean;
  lastSeen: string;
  activityOrder: number;
};

type ContactPresence = {
  isOnline: boolean;
  lastSeen: string;
  activityOrder: number;
};

// Demo presence information.
const CONTACT_PRESENCE: Record<string, ContactPresence> = {
  c01: {
    isOnline: true,
    lastSeen: 'online',
    activityOrder: 1,
  },
  c02: {
    isOnline: false,
    lastSeen: 'last seen recently',
    activityOrder: 4,
  },
  c03: {
    isOnline: true,
    lastSeen: 'online',
    activityOrder: 2,
  },
  c04: {
    isOnline: false,
    lastSeen: 'last seen today',
    activityOrder: 3,
  },
  c05: {
    isOnline: false,
    lastSeen: 'last seen within a week',
    activityOrder: 5,
  },
};

// Use the same contacts already available in the Chat List.
// This ensures each contact opens an existing conversation.
export const contacts1822: Contact1822[] =
  initialConversations1822
    .filter((conversation) => conversation.kind === 'personal')
    .map((conversation) => {
      const presence = CONTACT_PRESENCE[conversation.id] ?? {
        isOnline: false,
        lastSeen: 'last seen recently',
        activityOrder: 99,
      };

      return {
        id: conversation.id,
        name: conversation.name,
        initials: conversation.initials,
        avatarColor: conversation.avatarColor,
        ...presence,
      };
    });
