
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { Ionicons } from '@expo/vector-icons';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import ConversationTile1822 from '../components/ConversationTile1822';

import {
  initialConversations1822,
  type Conversation1822,
} from '../data/conversations1822';

import {
  groupToConversation1822,
  loadCreatedGroups1822,
  loadGroupMuteOverrides1822,
  saveGroupMuted1822,
} from '../data/groups1822';

import {
  channelToConversation1822,
  loadCreatedChannels1822,
} from '../data/channels1822';

import {
  loadChannelMuteOverrides1822,
  saveChannelMuted1822,
} from '../data/channelNotifications1822';

const BLUE = '#229ED9';

const SESSION_KEY = '@telegram_1822_logged_in';
const CHAT_LIST_KEY = '@telegram_1822_chat_list_v1';

type ChatFilter =
  | 'All'
  | 'Unread'
  | 'Personal'
  | 'Groups'
  | 'Channels';

const FILTERS: ChatFilter[] = [
  'All',
  'Unread',
  'Personal',
  'Groups',
  'Channels',
];

export default function InboxScreen() {
  const [conversations, setConversations] =
    useState<Conversation1822[]>(
      initialConversations1822
    );

  const [loaded, setLoaded] = useState(false);

  const [activeFilter, setActiveFilter] =
    useState<ChatFilter>('All');

  const [drawerVisible, setDrawerVisible] =
    useState(false);

  const [actionId, setActionId] =
    useState<string | null>(null);

  // ======================================
  // INITIAL LOAD
  // ======================================

  useEffect(() => {
    let active = true;

    async function loadConversations() {
      try {
        const [
          saved,
          createdGroups,
          createdChannels,
        ] = await Promise.all([
          AsyncStorage.getItem(CHAT_LIST_KEY),
          loadCreatedGroups1822(),
          loadCreatedChannels1822(),
        ]);

        if (!active) return;

        let savedItems: Conversation1822[] = [];

        if (saved) {
          try {
            const parsed: unknown = JSON.parse(saved);

            if (Array.isArray(parsed)) {
              savedItems = parsed.filter(
                (item): item is Conversation1822 =>
                  item !== null &&
                  typeof item === 'object' &&
                  typeof item.id === 'string'
              );
            }
          } catch (error) {
            console.warn(
              'Saved Inbox data is invalid:',
              error
            );
          }
        }

        // Restore previously saved preferences.
        const restore = (
          item: Conversation1822
        ): Conversation1822 => {
          const old = savedItems.find(
            (entry) => entry.id === item.id
          );

          if (!old) return item;

          return {
            ...item,

            preview:
              typeof old.preview === 'string'
                ? old.preview
                : item.preview,

            time:
              typeof old.time === 'string'
                ? old.time
                : item.time,

            unread:
              typeof old.unread === 'number'
                ? old.unread
                : item.unread,

            pinned:
              typeof old.pinned === 'boolean'
                ? old.pinned
                : item.pinned,

            muted:
              typeof old.muted === 'boolean'
                ? old.muted
                : item.muted,
          };
        };

        // Groups created by the user.
        const newGroups = createdGroups.map(
          (group) =>
            restore(groupToConversation1822(group))
        );

        // Channels created by the user.
        const newChannels = createdChannels.map(
          (channel) =>
            restore(channelToConversation1822(channel))
        );

        // Existing sample conversations.
        const defaultChats =
          initialConversations1822.map(restore);

        const combined = [
          ...newChannels,
          ...newGroups,
          ...defaultChats,
        ];

        // Load independent mute settings for groups
        // and channels.
        const [
          channelMuteOverrides,
          groupMuteOverrides,
        ] = await Promise.all([
          loadChannelMuteOverrides1822(
            combined
              .filter(
                (item) => item.kind === 'channel'
              )
              .map((item) => item.id)
          ),

          loadGroupMuteOverrides1822(
            combined
              .filter(
                (item) => item.kind === 'group'
              )
              .map((item) => item.id)
          ),
        ]);

        if (!active) return;

        // Prevent duplicate conversations.
        const unique = combined.filter(
          (item, index, array) =>
            array.findIndex(
              (entry) => entry.id === item.id
            ) === index
        );

        // Apply mute settings from independent storage.
        setConversations(
          unique.map((item) => {
            const override =
              item.kind === 'channel'
                ? channelMuteOverrides.get(item.id)
                : item.kind === 'group'
                  ? groupMuteOverrides.get(item.id)
                  : undefined;

            if (override === undefined) {
              return item;
            }

            return {
              ...item,
              muted: override,
            };
          })
        );
      } catch (error) {
        console.warn(
          'Chat list load failed:',
          error
        );
      } finally {
        if (active) {
          setLoaded(true);
        }
      }
    }

    void loadConversations();

    return () => {
      active = false;
    };
  }, []);

  // ======================================
  // SAVE INBOX DATA
  // ======================================

  useEffect(() => {
    if (!loaded) return;

    AsyncStorage.setItem(
      CHAT_LIST_KEY,
      JSON.stringify(conversations)
    ).catch((error) => {
      console.warn(
        'Chat list save failed:',
        error
      );
    });
  }, [conversations, loaded]);

  // ======================================
  // REFRESH INBOX ON FOCUS
  // ======================================

  useFocusEffect(
    useCallback(() => {
      if (!loaded) return;

      let active = true;

      async function refreshInbox() {
        try {
          const [
            createdGroups,
            createdChannels,
          ] = await Promise.all([
            loadCreatedGroups1822(),
            loadCreatedChannels1822(),
          ]);

          if (!active) return;

          const groupConversations =
            createdGroups.map(groupToConversation1822);

          const channelConversations =
            createdChannels.map(channelToConversation1822);

          const tracked = [
            ...channelConversations,
            ...groupConversations,
            ...initialConversations1822,
          ];

          const keys = tracked.map(
            (item) =>
              `@telegram_1822_dialogue_${item.id}_v1`
          );

          const [
            storedChats,
            latestInboxRaw,
            channelMuteOverrides,
            groupMuteOverrides,
          ] = await Promise.all([
            AsyncStorage.multiGet(keys),

            AsyncStorage.getItem(CHAT_LIST_KEY),

            loadChannelMuteOverrides1822(
              tracked
                .filter(
                  (item) => item.kind === 'channel'
                )
                .map((item) => item.id)
            ),

            loadGroupMuteOverrides1822(
              tracked
                .filter(
                  (item) => item.kind === 'group'
                )
                .map((item) => item.id)
            ),
          ]);

          if (!active) return;

          // Fallback for older saved channel settings.
          const savedMuted =
            new Map<string, boolean>();

          if (latestInboxRaw) {
            try {
              const parsed: unknown =
                JSON.parse(latestInboxRaw);

              if (Array.isArray(parsed)) {
                parsed.forEach((entry) => {
                  if (
                    entry &&
                    typeof entry.id === 'string' &&
                    entry.kind === 'channel' &&
                    typeof entry.muted === 'boolean'
                  ) {
                    savedMuted.set(
                      entry.id,
                      entry.muted
                    );
                  }
                });
              }
            } catch (error) {
              console.warn(
                'Could not read saved mute settings:',
                error
              );
            }
          }

          // Update latest message previews.
          const updates = new Map<
            string,
            {
              preview: string;
              time: string;
            }
          >();

          storedChats.forEach(
            ([, savedValue], index) => {
              if (savedValue === null) return;

              try {
                const parsed: unknown =
                  JSON.parse(savedValue);

                if (!Array.isArray(parsed)) {
                  return;
                }

                const validMessages = parsed.filter(
                  (message) =>
                    message !== null &&
                    typeof message === 'object' &&
                    typeof message.text === 'string' &&
                    typeof message.createdAt === 'string'
                );

                const last =
                  validMessages[
                    validMessages.length - 1
                  ];

                // Chat history intentionally cleared.
                if (!last) {
                  updates.set(
                    tracked[index].id,
                    {
                      preview: 'No messages yet',
                      time: '',
                    }
                  );

                  return;
                }

                const sentAt = new Date(
                  last.createdAt
                );

                const time = Number.isNaN(
                  sentAt.getTime()
                )
                  ? ''
                  : sentAt.toLocaleTimeString(
                      'en-US',
                      {
                        hour: 'numeric',
                        minute: '2-digit',
                      }
                    );

                updates.set(
                  tracked[index].id,
                  {
                    preview: last.text,
                    time,
                  }
                );
              } catch (error) {
                console.warn(
                  'Chat preview parse failed:',
                  error
                );
              }
            }
          );

          // Merge newly created groups and channels.
          setConversations((current) => {
            const knownIds = new Set(
              current.map((item) => item.id)
            );

            const missingConversations = [
              ...channelConversations,
              ...groupConversations,
            ].filter(
              (item) => !knownIds.has(item.id)
            );

            let changed =
              missingConversations.length > 0;

            const combined = [
              ...missingConversations,
              ...current,
            ];

            const next = combined.map((item) => {
              const latest = updates.get(item.id);

              // Independent storage is authoritative
              // for group and channel mute settings.
              const latestMuted =
                item.kind === 'channel'
                  ? channelMuteOverrides.get(item.id) ??
                    savedMuted.get(item.id)
                  : item.kind === 'group'
                    ? groupMuteOverrides.get(item.id)
                    : undefined;

              const preview =
                latest?.preview ?? item.preview;

              const time =
                latest?.time ?? item.time;

              const muted =
                latestMuted ?? item.muted;

              if (
                item.preview === preview &&
                item.time === time &&
                item.muted === muted
              ) {
                return item;
              }

              changed = true;

              return {
                ...item,
                preview,
                time,
                muted,
              };
            });

            return changed ? next : current;
          });
        } catch (error) {
          console.warn(
            'Could not refresh Inbox:',
            error
          );
        }
      }

      void refreshInbox();

      return () => {
        active = false;
      };
    }, [loaded])
  );

  // ======================================
  // FILTER CONVERSATIONS
  // ======================================

  const visibleConversations = useMemo(() => {
    const filtered = conversations.filter((item) => {
      switch (activeFilter) {
        case 'Unread':
          return item.unread > 0;

        case 'Personal':
          return item.kind === 'personal';

        case 'Groups':
          return item.kind === 'group';

        case 'Channels':
          return item.kind === 'channel';

        default:
          return true;
      }
    });

    return [...filtered].sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned)
    );
  }, [conversations, activeFilter]);

  const selectedConversation =
    conversations.find(
      (item) => item.id === actionId
    );

  const totalUnread = conversations.reduce(
    (total, item) => total + item.unread,
    0
  );

  // ======================================
  // OPEN CONVERSATIONS
  // ======================================

  function openConversation(
    item: Conversation1822
  ) {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === item.id
          ? {
              ...conversation,
              unread: 0,
            }
          : conversation
      )
    );

    // Channels open Channel Feed.
    if (item.kind === 'channel') {
      router.push({
        pathname: '/channel-feed',
        params: {
          id: item.id,
          name: item.name,
        },
      });

      return;
    }

    // Groups and personal chats open Dialogue.
    router.push({
      pathname: '/dialogue/[id]',
      params: {
        id: item.id,
        name: item.name,
      },
    });
  }

  // ======================================
  // PIN / UNPIN
  // ======================================

  function togglePinned() {
    if (!actionId) return;

    setConversations((current) =>
      current.map((item) =>
        item.id === actionId
          ? {
              ...item,
              pinned: !item.pinned,
            }
          : item
      )
    );

    setActionId(null);
  }

  // ======================================
  // MUTE / UNMUTE
  // ======================================

  async function toggleMuted() {
    if (!actionId || !selectedConversation) {
      return;
    }

    const targetId = selectedConversation.id;
    const previousMuted = selectedConversation.muted;
    const nextMuted = !previousMuted;

    const isChannel =
      selectedConversation.kind === 'channel';

    const isGroup =
      selectedConversation.kind === 'group';

    setActionId(null);

    // Update visible Inbox immediately.
    setConversations((current) =>
      current.map((item) =>
        item.id === targetId
          ? {
              ...item,
              muted: nextMuted,
            }
          : item
      )
    );

    // Save channel and group preferences separately.
    if (isChannel || isGroup) {
      try {
        if (isChannel) {
          await saveChannelMuted1822(
            targetId,
            nextMuted
          );
        } else {
          await saveGroupMuted1822(
            targetId,
            nextMuted
          );
        }
      } catch (error) {
        console.warn(
          'Could not save notification settings:',
          error
        );

        // Restore previous state on failure.
        setConversations((current) =>
          current.map((item) =>
            item.id === targetId
              ? {
                  ...item,
                  muted: previousMuted,
                }
              : item
          )
        );

        Alert.alert(
          'Error',
          'Could not update notifications. Please try again.'
        );
      }
    }
  }

  // ======================================
  // READ / UNREAD
  // ======================================

  function toggleRead() {
    if (!actionId) return;

    setConversations((current) =>
      current.map((item) =>
        item.id === actionId
          ? {
              ...item,
              unread: item.unread > 0 ? 0 : 1,
            }
          : item
      )
    );

    setActionId(null);
  }

  // ======================================
  // LOGOUT
  // ======================================

  async function handleLogout() {
    try {
      await AsyncStorage.removeItem(
        SESSION_KEY
      );

      setDrawerVisible(false);
      router.replace('/');
    } catch {
      Alert.alert(
        'Error',
        'Unable to log out. Please try again.'
      );
    }
  }

  // ======================================
  // SCREEN UI
  // ======================================

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >
      <StatusBar barStyle="dark-content" />

      {/* Telegram Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => setDrawerVisible(true)}
          style={styles.headerIcon}
          accessibilityLabel="Open menu"
        >
          <Ionicons
            name="menu"
            size={28}
            color="#263744"
          />
        </Pressable>

        <View style={styles.headerTitleArea}>
          <Text style={styles.headerTitle}>
            Telegram
          </Text>

          <Text style={styles.headerSubtitle}>
            {conversations.length} conversations
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/find')}
          style={styles.headerIcon}
          accessibilityLabel="Search"
        >
          <Ionicons
            name="search-outline"
            size={25}
            color="#263744"
          />
        </Pressable>
      </View>

      {/* Category Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}
        >
          {FILTERS.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[
                styles.tab,
                activeFilter === filter &&
                  styles.activeTab,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeFilter === filter &&
                    styles.activeTabText,
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Conversation List */}
      <FlatList
        data={visibleConversations}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ConversationTile1822
            conversation={item}
            onOpen={() => openConversation(item)}
            onLongPress={() => setActionId(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={52}
              color="#BED6E3"
            />

            <Text style={styles.emptyTitle}>
              No conversations here
            </Text>

            <Text style={styles.emptyDescription}>
              Try another category.
            </Text>
          </View>
        }
      />

      {/* New Message Button */}
      <Pressable
        onPress={() => router.push('/compose')}
        style={({ pressed }) => [
          styles.fab,
          pressed && styles.fabPressed,
        ]}
        accessibilityLabel="New message"
      >
        <Ionicons
          name="pencil"
          size={26}
          color="#FFFFFF"
        />
      </Pressable>

      {/* Side Menu */}
      <Modal
        visible={drawerVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setDrawerVisible(false)}
      >
        <View style={styles.drawerRoot}>
          <Pressable
            style={styles.drawerBackdrop}
            onPress={() => setDrawerVisible(false)}
          />

          <SafeAreaView
            style={styles.drawerPanel}
            edges={['top', 'bottom']}
          >
            <View style={styles.drawerHeader}>
              <View style={styles.drawerAvatar}>
                <Ionicons
                  name="paper-plane"
                  size={33}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.drawerName}>
                Telegram Demo
              </Text>

              <Text style={styles.drawerCaption}>
                120231822
              </Text>
            </View>

            {/* New Message */}
            <Pressable
              style={styles.drawerItem}
              onPress={() => {
                setDrawerVisible(false);
                router.push('/compose');
              }}
            >
              <Ionicons
                name="create-outline"
                size={22}
                color="#637A89"
              />

              <Text style={styles.drawerItemText}>
                New Message
              </Text>
            </Pressable>

            {/* Contacts */}
            <Pressable
              style={styles.drawerItem}
              onPress={() => {
                setDrawerVisible(false);
                router.push('/address-book');
              }}
              accessibilityRole="button"
              accessibilityLabel="Open Contacts"
            >
              <Ionicons
                name="people-outline"
                size={22}
                color="#637A89"
              />

              <Text style={styles.drawerItemText}>
                Contacts
              </Text>
            </Pressable>

            {/* Search */}
            <Pressable
              style={styles.drawerItem}
              onPress={() => {
                setDrawerVisible(false);
                router.push('/find');
              }}
            >
              <Ionicons
                name="search-outline"
                size={22}
                color="#637A89"
              />

              <Text style={styles.drawerItemText}>
                Search
              </Text>
            </Pressable>

            <View style={styles.drawerDivider} />

            {/* Settings */}
            <Pressable
              style={styles.drawerItem}
              onPress={() => {
                setDrawerVisible(false);
                router.push('/settings');
              }}
              accessibilityRole="button"
              accessibilityLabel="Open Settings"
            >
              <Ionicons
                name="settings-outline"
                size={22}
                color="#637A89"
              />

              <Text style={styles.drawerItemText}>
                Settings
              </Text>
            </Pressable>

            {/* Unread Counter */}
            <View style={styles.drawerItem}>
              <Ionicons
                name="chatbubbles-outline"
                size={22}
                color="#637A89"
              />

              <Text style={styles.drawerItemText}>
                {totalUnread} unread messages
              </Text>
            </View>

            {/* Logout */}
            <Pressable
              style={styles.drawerItem}
              onPress={handleLogout}
            >
              <Ionicons
                name="log-out-outline"
                size={22}
                color="#D55555"
              />

              <Text
                style={[
                  styles.drawerItemText,
                  styles.logoutText,
                ]}
              >
                Log Out
              </Text>
            </Pressable>
          </SafeAreaView>
        </View>
      </Modal>

      {/* Long-Press Conversation Actions */}
      <Modal
        visible={actionId !== null}
        animationType="fade"
        transparent
        onRequestClose={() => setActionId(null)}
      >
        <View style={styles.actionOverlay}>
          <Pressable
            style={styles.actionBackdrop}
            onPress={() => setActionId(null)}
          />

          <View style={styles.actionSheet}>
            <View style={styles.sheetHandle} />

            <Text style={styles.sheetTitle}>
              {selectedConversation?.name ||
                'Conversation'}
            </Text>

            {/* Pin / Unpin */}
            <Pressable
              style={styles.actionItem}
              onPress={togglePinned}
            >
              <Ionicons
                name="pin-outline"
                size={22}
                color={BLUE}
              />

              <Text style={styles.actionText}>
                {selectedConversation?.pinned
                  ? 'Unpin Chat'
                  : 'Pin Chat'}
              </Text>
            </Pressable>

            {/* Mute / Unmute */}
            <Pressable
              style={styles.actionItem}
              onPress={() => void toggleMuted()}
            >
              <Ionicons
                name={
                  selectedConversation?.muted
                    ? 'volume-high-outline'
                    : 'volume-mute-outline'
                }
                size={22}
                color={BLUE}
              />

              <Text style={styles.actionText}>
                {selectedConversation?.muted
                  ? 'Unmute Notifications'
                  : 'Mute Notifications'}
              </Text>
            </Pressable>

            {/* Read / Unread */}
            <Pressable
              style={styles.actionItem}
              onPress={toggleRead}
            >
              <Ionicons
                name="checkmark-done-outline"
                size={22}
                color={BLUE}
              />

              <Text style={styles.actionText}>
                {selectedConversation?.unread
                  ? 'Mark as Read'
                  : 'Mark as Unread'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setActionId(null)}
            >
              <Text style={styles.cancelText}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F3F5',
  },

  headerIcon: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitleArea: {
    flex: 1,
    paddingLeft: 10,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: '#263744',
  },

  headerSubtitle: {
    fontSize: 11,
    color: '#94A3AD',
    marginTop: 2,
  },

  tabsWrapper: {
    height: 53,
    borderBottomWidth: 1,
    borderBottomColor: '#ECF1F4',
  },

  tabsContent: {
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 4,
  },

  tab: {
    height: 51,
    paddingHorizontal: 17,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },

  activeTab: {
    borderBottomColor: BLUE,
  },

  tabText: {
    color: '#8796A0',
    fontSize: 14,
    fontWeight: '600',
  },

  activeTabText: {
    color: BLUE,
  },

  listContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 35,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#4B6270',
    marginTop: 17,
  },

  emptyDescription: {
    fontSize: 13,
    color: '#97A8B2',
    marginTop: 7,
  },

  fab: {
    position: 'absolute',
    right: 23,
    bottom: 25,
    width: 59,
    height: 59,
    borderRadius: 30,
    backgroundColor: BLUE,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: BLUE,
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },

  drawerRoot: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.30)',
  },

  drawerBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },

  drawerPanel: {
    width: '79%',
    backgroundColor: '#FFFFFF',
  },

  drawerHeader: {
    backgroundColor: BLUE,
    paddingHorizontal: 23,
    paddingTop: 35,
    paddingBottom: 25,
  },

  drawerAvatar: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  drawerName: {
    marginTop: 18,
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },

  drawerCaption: {
    color: '#D9F1FC',
    fontSize: 13,
    marginTop: 5,
  },

  drawerItem: {
    minHeight: 53,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 23,
    gap: 17,
  },

  drawerItemText: {
    color: '#30434F',
    fontSize: 15,
    fontWeight: '500',
  },

  drawerDivider: {
    height: 1,
    backgroundColor: '#EDF1F3',
    marginVertical: 9,
  },

  logoutText: {
    color: '#D55555',
  },

  actionOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  actionBackdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },

  actionSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 34,
  },

  sheetHandle: {
    width: 38,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#DCE3E8',
    alignSelf: 'center',
    marginBottom: 20,
  },

  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#263744',
    marginBottom: 12,
  },

  actionItem: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  actionText: {
    fontSize: 15,
    color: '#30434F',
  },

  cancelButton: {
    backgroundColor: '#F1F5F7',
    borderRadius: 13,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 15,
  },

  cancelText: {
    fontSize: 15,
    color: '#687F8D',
    fontWeight: '600',
  },
});
