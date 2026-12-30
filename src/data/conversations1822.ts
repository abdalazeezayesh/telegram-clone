
export type ConversationKind1822 =
  | 'personal'
  | 'group'
  | 'channel';

export type Conversation1822 = {
  id: string;
  name: string;
  preview: string;
  time: string;
  initials: string;
  avatarColor: string;
  kind: ConversationKind1822;
  unread: number;
  pinned: boolean;
  muted: boolean;
  outgoing: boolean;
};

export const initialConversations1822: Conversation1822[] = [
  {
    id: 'c01',
    name: 'Salma Khaled',
    preview: 'Did you finish the mobile UI?',
    time: '10:18',
    initials: 'SK',
    avatarColor: '#E88C70',
    kind: 'personal',
    unread: 3,
    pinned: true,
    muted: false,
    outgoing: false,
  },
  {
    id: 'g01',
    name: 'Mobile Developers',
    preview: 'Ahmad: See you at the meeting!',
    time: '09:45',
    initials: 'MD',
    avatarColor: '#5B9DD6',
    kind: 'group',
    unread: 12,
    pinned: true,
    muted: false,
    outgoing: false,
  },
  {
    id: 'c02',
    name: 'Yousef Nasser',
    preview: 'Okay, I will send it today.',
    time: 'Yesterday',
    initials: 'YN',
    avatarColor: '#8F7ACA',
    kind: 'personal',
    unread: 0,
    pinned: true,
    muted: true,
    outgoing: true,
  },
  {
    id: 'c03',
    name: 'Dana Ibrahim',
    preview: 'Thank you so much!',
    time: '11:02',
    initials: 'DI',
    avatarColor: '#DF799C',
    kind: 'personal',
    unread: 1,
    pinned: false,
    muted: false,
    outgoing: false,
  },
  {
    id: 'ch01',
    name: 'Tech Daily Updates',
    preview: 'New tips for React Native developers',
    time: 'Yesterday',
    initials: 'TD',
    avatarColor: '#479BB1',
    kind: 'channel',
    unread: 8,
    pinned: false,
    muted: true,
    outgoing: false,
  },
  {
    id: 'c04',
    name: 'Kareem Ali',
    preview: 'You: The design looks great!',
    time: 'Mon',
    initials: 'KA',
    avatarColor: '#60A88F',
    kind: 'personal',
    unread: 0,
    pinned: false,
    muted: false,
    outgoing: true,
  },
  {
    id: 'g02',
    name: 'University Project Team',
    preview: 'Maya: I uploaded the assignment.',
    time: 'Mon',
    initials: 'UP',
    avatarColor: '#D89F57',
    kind: 'group',
    unread: 0,
    pinned: false,
    muted: false,
    outgoing: false,
  },
  {
    id: 'c05',
    name: 'Omar Hamdan',
    preview: 'Are you available tomorrow?',
    time: 'Sun',
    initials: 'OH',
    avatarColor: '#6C91C8',
    kind: 'personal',
    unread: 2,
    pinned: false,
    muted: false,
    outgoing: false,
  },
  {
    id: 'ch02',
    name: 'Design Inspiration',
    preview: 'Explore our latest creative ideas',
    time: 'Sat',
    initials: 'DI',
    avatarColor: '#B477B0',
    kind: 'channel',
    unread: 0,
    pinned: false,
    muted: true,
    outgoing: false,
  },
];

export function findConversation1822(
  id: string
): Conversation1822 | undefined {
  return initialConversations1822.find(
    (conversation) => conversation.id === id
  );
}
