
import { Ionicons } from '@expo/vector-icons';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  contacts1822,
  type Contact1822,
} from '../../data/contacts1822';

import {
  initialConversations1822,
} from '../../data/conversations1822';

import {
  loadCreatedGroups1822,
} from '../../data/groups1822';

import {
  SAMPLE_GROUPS1822,
} from '../../data/groupSamples1822';

import {
  CHAT_FONT_SIZES1822,
  DEFAULT_CHAT_APPEARANCE1822,
  getChatPalette1822,
  loadChatAppearance1822,
} from '../../data/chatAppearance1822';

type ChatMessage = {
  id: string;
  text: string;
  sender: 'me' | 'them';
  createdAt: string;
  senderId?: string;
};

type MessageStore = {
  chatId: string;
  messages: ChatMessage[];
};

// ======================================
// HELPER FUNCTIONS
// ======================================

function readableTime(iso: string) {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function readableDate(iso: string) {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toDateString() ===
    new Date().toDateString()
    ? 'Today'
    : date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase() || 'U'
  );
}

function demoMessages(
  preview: string,
  groupId: string | null
): ChatMessage[] {
  const now = Date.now();

  const members = groupId
    ? SAMPLE_GROUPS1822[groupId]?.memberIds ?? []
    : [];

  return [
    {
      id: 'sample-in-1',
      sender: 'them',
      senderId: members[0],
      text: 'Hey! 👋 How are you doing?',
      createdAt: new Date(
        now - 45 * 60000
      ).toISOString(),
    },
    {
      id: 'sample-out-1',
      sender: 'me',
      text: 'Hi! I am doing great, thanks 😊',
      createdAt: new Date(
        now - 39 * 60000
      ).toISOString(),
    },
    {
      id: 'sample-in-2',
      sender: 'them',
      senderId: members[1] ?? members[0],
      text:
        preview.trim() ||
        'Nice! Just wanted to say hello.',
      createdAt: new Date(
        now - 33 * 60000
      ).toISOString(),
    },
  ];
}

// ======================================
// SCREEN
// ======================================

export default function DialogueScreen() {
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
  }>();

  const chatId =
    typeof params.id === 'string'
      ? params.id
      : '';

  const original =
    initialConversations1822.find(
      (item) => item.id === chatId
    );

  const chatName =
    typeof params.name === 'string' &&
    params.name.trim()
      ? params.name
      : original?.name ??
        'Telegram Contact';

  const isGroup =
    chatId.startsWith('group-1822-') ||
    original?.kind === 'group';

  const historyKey =
    `@telegram_1822_dialogue_${chatId}_v1`;

  // ======================================
  // STATE
  // ======================================

  const [store, setStore] =
    useState<MessageStore | null>(null);

  const [draft, setDraft] =
    useState('');

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [search, setSearch] =
    useState('');

  const [memberIds, setMemberIds] =
    useState<string[]>([]);

  const [appearance, setAppearance] =
    useState(DEFAULT_CHAT_APPEARANCE1822);

  const listRef =
    useRef<FlatList<ChatMessage>>(null);

  const palette = useMemo(
    () => getChatPalette1822(appearance),
    [appearance]
  );

  const fontSize =
    CHAT_FONT_SIZES1822[appearance.fontSize];

  const ready =
    store?.chatId === chatId;

  const messages = useMemo(
    () =>
      ready
        ? store?.messages ?? []
        : [],
    [ready, store]
  );

  // Get actual group contacts.
  const members = useMemo(
    () =>
      memberIds
        .map((id) =>
          contacts1822.find(
            (person) => person.id === id
          )
        )
        .filter(
          (person): person is Contact1822 =>
            !!person
        ),
    [memberIds]
  );

  // ======================================
  // LOAD APPEARANCE + GROUP MEMBERS
  // ======================================

  useFocusEffect(
    useCallback(() => {
      let active = true;

      loadChatAppearance1822()
        .then((value) => {
          if (active) {
            setAppearance(value);
          }
        })
        .catch((error) => {
          console.warn(
            'Appearance load failed:',
            error
          );
        });

      if (isGroup) {
        loadCreatedGroups1822()
          .then((groups) => {
            if (!active) return;

            const created = groups.find(
              (group) => group.id === chatId
            );

            setMemberIds(
              created?.memberIds ??
                SAMPLE_GROUPS1822[chatId]
                  ?.memberIds ??
                []
            );
          })
          .catch((error) => {
            console.warn(
              'Group members load failed:',
              error
            );
          });
      } else {
        setMemberIds([]);
      }

      return () => {
        active = false;
      };
    }, [chatId, isGroup])
  );

  // ======================================
  // LOAD SAVED MESSAGES
  // ======================================

  useEffect(() => {
    let active = true;

    setStore(null);
    setDraft('');
    setSearch('');
    setSearchOpen(false);

    async function load() {
      let savedMessages:
        ChatMessage[] | null = null;

      try {
        const raw =
          await AsyncStorage.getItem(
            historyKey
          );

        if (raw !== null) {
          const parsed: unknown =
            JSON.parse(raw);

          if (Array.isArray(parsed)) {
            savedMessages = parsed.filter(
              (item): item is ChatMessage =>
                item &&
                typeof item.id === 'string' &&
                typeof item.text === 'string' &&
                (
                  item.sender === 'me' ||
                  item.sender === 'them'
                ) &&
                typeof item.createdAt === 'string'
            );
          }
        }
      } catch (error) {
        console.warn(
          'Chat history load failed:',
          error
        );
      }

      if (!active) return;

      setStore({
        chatId,

        messages:
          savedMessages ??
          (
            isGroup &&
            chatId.startsWith('group-1822-')
              ? []
              : demoMessages(
                  original?.preview ?? '',
                  isGroup ? chatId : null
                )
          ),
      });
    }

    void load();

    return () => {
      active = false;
    };
  }, [
    chatId,
    historyKey,
    isGroup,
    original?.preview,
  ]);

  // ======================================
  // SAVE MESSAGES
  // ======================================

  useEffect(() => {
    if (!ready || !store) return;

    AsyncStorage.setItem(
      historyKey,
      JSON.stringify(store.messages)
    ).catch((error) => {
      console.warn(
        'Chat history save failed:',
        error
      );
    });
  }, [historyKey, ready, store]);

  // ======================================
  // SEARCH INSIDE CHAT
  // ======================================

  const filtered = useMemo(() => {
    const term =
      search.trim().toLowerCase();

    if (!searchOpen || !term) {
      return messages;
    }

    return messages.filter(
      (item) =>
        item.text
          .toLowerCase()
          .includes(term)
    );
  }, [
    messages,
    searchOpen,
    search,
  ]);

  // ======================================
  // IDENTIFY GROUP MESSAGE SENDER
  // ======================================

  function memberFor(
    message: ChatMessage
  ): Contact1822 | undefined {
    if (
      !isGroup ||
      message.sender === 'me'
    ) {
      return undefined;
    }

    const demo =
      SAMPLE_GROUPS1822[chatId]
        ?.memberIds ?? [];

    // Support old sample messages already saved.
    const legacyId =
      message.id === 'sample-in-1'
        ? demo[0]
        : message.id === 'sample-in-2'
          ? demo[1] ?? demo[0]
          : undefined;

    const senderId =
      message.senderId ?? legacyId;

    return members.find(
      (person) => person.id === senderId
    );
  }

  // ======================================
  // OPEN PROFILE OR GROUP INFO
  // ======================================

  function openInfo() {
    setMenuOpen(false);

    if (isGroup) {
      router.push({
        pathname: '/group-info',
        params: {
          id: chatId,
        },
      });
    } else {
      router.push({
        pathname: '/person/[id]',
        params: {
          id: chatId,
          name: chatName,
        },
      });
    }
  }

  function openMember(
    person: Contact1822
  ) {
    router.push({
      pathname: '/person/[id]',
      params: {
        id: person.id,
        name: person.name,
      },
    });
  }

  // ======================================
  // SEND MESSAGE
  // ======================================

  function send() {
    if (!ready || !draft.trim()) {
      return;
    }

    const message: ChatMessage = {
      id:
        `me-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,

      text: draft.trim(),
      sender: 'me',
      createdAt: new Date().toISOString(),
    };

    setStore((old) =>
      old?.chatId === chatId
        ? {
            ...old,
            messages: [
              ...old.messages,
              message,
            ],
          }
        : old
    );

    setDraft('');
    setSearchOpen(false);
    setSearch('');

    requestAnimationFrame(() =>
      listRef.current?.scrollToEnd({
        animated: true,
      })
    );
  }

  // ======================================
  // DELETE OWN MESSAGE
  // ======================================

  function deleteOwnMessage(
    message: ChatMessage
  ) {
    if (message.sender !== 'me') {
      return;
    }

    Alert.alert(
      'Delete message?',
      'Delete this message from the local chat?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',

          onPress: () =>
            setStore((old) =>
              old?.chatId === chatId
                ? {
                    ...old,
                    messages:
                      old.messages.filter(
                        (item) =>
                          item.id !== message.id
                      ),
                  }
                : old
            ),
        },
      ]
    );
  }

  // ======================================
  // CLEAR CHAT
  // ======================================

  function clearChat() {
    setMenuOpen(false);

    Alert.alert(
      'Clear chat history?',
      'Delete all messages saved for this demo conversation?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear',
          style: 'destructive',

          onPress: () =>
            setStore((old) =>
              old?.chatId === chatId
                ? {
                    ...old,
                    messages: [],
                  }
                : old
            ),
        },
      ]
    );
  }

  // ======================================
  // UI
  // ======================================

  return (
    <SafeAreaView
      style={[
        styles.screen,
        {
          backgroundColor:
            palette.background,
        },
      ]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={
          appearance.theme === 'dark'
            ? 'light-content'
            : 'dark-content'
        }
      />

      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor:
              palette.header,
            borderBottomColor:
              palette.border,
          },
        ]}
      >
        {/* Back */}
        <Pressable
          style={styles.iconButton}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color={palette.text}
          />
        </Pressable>

        {/* Person / Group */}
        <Pressable
          style={styles.headerPerson}
          onPress={openInfo}
          accessibilityLabel={
            isGroup
              ? 'Open group info'
              : 'Open profile'
          }
        >
          <View
            style={[
              styles.headerAvatar,
              {
                backgroundColor:
                  isGroup
                    ? '#229ED9'
                    : original?.avatarColor ??
                      '#62A8DB',
              },
            ]}
          >
            {isGroup ? (
              <Ionicons
                name="people"
                size={24}
                color="#FFFFFF"
              />
            ) : (
              <Text style={styles.avatarInitials}>
                {initials(chatName)}
              </Text>
            )}
          </View>

          <View style={styles.headerText}>
            <Text
              style={[
                styles.headerName,
                {
                  color: palette.text,
                },
              ]}
              numberOfLines={1}
            >
              {chatName}
            </Text>

            <Text
              style={[
                styles.headerStatus,
                {
                  color: palette.secondary,
                },
              ]}
              numberOfLines={1}
            >
              {isGroup
                ? `${
                    memberIds.length
                      ? memberIds.length + 1
                      : '—'
                  } members · tap for info`
                : 'last seen recently'}
            </Text>
          </View>
        </Pressable>

        {/* Group Info / Voice Call */}
        <Pressable
          style={styles.iconButton}
          onPress={
            isGroup
              ? openInfo
              : () =>
                  Alert.alert(
                    'Voice call',
                    'Calls are unavailable in this offline prototype.'
                  )
          }
          accessibilityLabel={
            isGroup
              ? 'Group information'
              : 'Voice call'
          }
        >
          <Ionicons
            name={
              isGroup
                ? 'information-circle-outline'
                : 'call-outline'
            }
            size={24}
            color={palette.text}
          />
        </Pressable>

        {/* More */}
        <Pressable
          style={styles.iconButton}
          onPress={() => setMenuOpen(true)}
          accessibilityLabel="More options"
        >
          <Ionicons
            name="ellipsis-vertical"
            size={23}
            color={palette.text}
          />
        </Pressable>
      </View>

      {/* Message Search */}
      {searchOpen && (
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor:
                palette.header,
              borderBottomColor:
                palette.border,
            },
          ]}
        >
          <Ionicons
            name="search"
            size={19}
            color={palette.secondary}
          />

          <TextInput
            autoFocus
            value={search}
            onChangeText={setSearch}
            placeholder="Search messages"
            placeholderTextColor={
              palette.secondary
            }
            style={[
              styles.searchInput,
              {
                color: palette.text,
              },
            ]}
          />

          <Pressable
            onPress={() => {
              setSearchOpen(false);
              setSearch('');
            }}
            accessibilityLabel="Close search"
          >
            <Ionicons
              name="close-circle"
              size={22}
              color={palette.secondary}
            />
          </Pressable>
        </View>
      )}

      <KeyboardAvoidingView
        style={styles.body}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        {!ready ? (
          <View style={styles.center}>
            <ActivityIndicator
              size="large"
              color={palette.accent}
            />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={filtered}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={
              styles.messages
            }
            onContentSizeChange={() => {
              if (!searchOpen) {
                listRef.current?.scrollToEnd({
                  animated: false,
                });
              }
            }}
            ListHeaderComponent={
              <View>
                {isGroup && (
                  <View
                    style={[
                      styles.groupCard,
                      {
                        backgroundColor:
                          palette.card,
                        borderColor:
                          palette.border,
                      },
                    ]}
                  >
                    <Pressable
                      onPress={openInfo}
                      style={styles.groupCardTitle}
                    >
                      <Ionicons
                        name="people-circle-outline"
                        size={25}
                        color={palette.accent}
                      />

                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.groupTitle,
                            {
                              color: palette.text,
                            },
                          ]}
                        >
                          Group conversation
                        </Text>

                        <Text
                          style={[
                            styles.groupSubtitle,
                            {
                              color:
                                palette.secondary,
                            },
                          ]}
                        >
                          You and {memberIds.length} selected member(s) · tap for details
                        </Text>
                      </View>

                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={palette.secondary}
                      />
                    </Pressable>

                    {/* Member Avatars */}
                    {members.length > 0 && (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={
                          false
                        }
                        contentContainerStyle={
                          styles.memberStrip
                        }
                      >
                        {/* Current User */}
                        <View style={styles.miniMember}>
                          <View
                            style={[
                              styles.miniAvatar,
                              {
                                backgroundColor:
                                  palette.accent,
                              },
                            ]}
                          >
                            <Ionicons
                              name="person"
                              size={18}
                              color="#FFFFFF"
                            />
                          </View>

                          <Text
                            style={[
                              styles.miniName,
                              {
                                color: palette.text,
                              },
                            ]}
                          >
                            You
                          </Text>
                        </View>

                        {/* Group Members */}
                        {members.map((person) => (
                          <Pressable
                            key={person.id}
                            onPress={() =>
                              openMember(person)
                            }
                            style={styles.miniMember}
                          >
                            <View
                              style={[
                                styles.miniAvatar,
                                {
                                  backgroundColor:
                                    person.avatarColor,
                                },
                              ]}
                            >
                              <Text
                                style={
                                  styles.miniInitials
                                }
                              >
                                {person.initials}
                              </Text>
                            </View>

                            <Text
                              style={[
                                styles.miniName,
                                {
                                  color: palette.text,
                                },
                              ]}
                              numberOfLines={1}
                            >
                              {person.name}
                            </Text>
                          </Pressable>
                        ))}
                      </ScrollView>
                    )}
                  </View>
                )}

                {/* Date Separator */}
                {filtered.length > 0 && (
                  <View
                    style={[
                      styles.dateSeparator,
                      {
                        backgroundColor:
                          palette.date,
                      },
                    ]}
                  >
                    <Text style={styles.dateText}>
                      {readableDate(
                        filtered[0].createdAt
                      )}
                    </Text>
                  </View>
                )}
              </View>
            }

            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={41}
                  color={palette.secondary}
                />

                <Text
                  style={{
                    color: palette.secondary,
                  }}
                >
                  {search.trim()
                    ? 'No matching messages'
                    : 'No messages yet. Say hello!'}
                </Text>
              </View>
            }

            renderItem={({ item }) => {
              const mine =
                item.sender === 'me';

              const person =
                memberFor(item);

              return (
                <View
                  style={[
                    styles.messageRow,
                    {
                      justifyContent: mine
                        ? 'flex-end'
                        : 'flex-start',
                    },
                  ]}
                >
                  {/* Group Sender Avatar */}
                  {isGroup && !mine && (
                    <View
                      style={[
                        styles.senderAvatar,
                        {
                          backgroundColor:
                            person?.avatarColor ??
                            '#7F93A4',
                        },
                      ]}
                    >
                      <Text
                        style={
                          styles.senderInitials
                        }
                      >
                        {person?.initials ?? '?'}
                      </Text>
                    </View>
                  )}

                  {/* Message Bubble */}
                  <Pressable
                    onLongPress={() =>
                      deleteOwnMessage(item)
                    }
                    accessibilityLabel={
                      mine
                        ? 'Long press to delete your message'
                        : 'Incoming message'
                    }
                    style={[
                      styles.bubble,

                      mine
                        ? styles.outgoing
                        : styles.incoming,

                      {
                        backgroundColor: mine
                          ? palette.outgoing
                          : palette.incoming,
                      },
                    ]}
                  >
                    {/* Sender Name */}
                    {isGroup && (
                      <Text
                        style={[
                          styles.senderName,
                          {
                            color: mine
                              ? palette.accent
                              : person?.avatarColor ??
                                palette.accent,
                          },
                        ]}
                      >
                        {mine
                          ? 'You'
                          : person?.name ??
                            'Group member'}
                      </Text>
                    )}

                    {/* Message */}
                    <Text
                      style={{
                        color: palette.text,
                        fontSize,
                        lineHeight:
                          fontSize + 7,
                      }}
                    >
                      {item.text}
                    </Text>

                    {/* Time + Read Status */}
                    <View
                      style={styles.bubbleFooter}
                    >
                      <Text
                        style={{
                          color:
                            palette.secondary,
                          fontSize: 10,
                        }}
                      >
                        {readableTime(
                          item.createdAt
                        )}
                      </Text>

                      {mine && (
                        <Ionicons
                          name="checkmark-done"
                          size={16}
                          color={palette.accent}
                        />
                      )}
                    </View>
                  </Pressable>
                </View>
              );
            }}
          />
        )}

        {/* Message Composer */}
        <View
          style={[
            styles.composer,
            {
              backgroundColor:
                palette.header,
              borderTopColor:
                palette.border,
            },
          ]}
        >
          <Pressable
            style={styles.attach}
            onPress={() =>
              Alert.alert(
                'Attachment',
                'File uploads are not part of this local UI prototype.'
              )
            }
            accessibilityLabel="Attach"
          >
            <Ionicons
              name="attach"
              size={24}
              color={palette.secondary}
            />
          </Pressable>

          <TextInput
            multiline
            maxLength={1000}
            editable={ready}
            value={draft}
            onChangeText={setDraft}
            placeholder="Message"
            placeholderTextColor={
              palette.secondary
            }
            style={[
              styles.composerInput,
              {
                color: palette.text,
                fontSize,
              },
            ]}
          />

          <Pressable
            onPress={send}
            disabled={!ready || !draft.trim()}
            accessibilityLabel="Send message"
            style={[
              styles.sendButton,
              {
                backgroundColor:
                  ready && draft.trim()
                    ? palette.accent
                    : palette.disabled,
              },
            ]}
          >
            <Ionicons
              name="send"
              size={21}
              color="#FFFFFF"
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* Menu */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setMenuOpen(false)
        }
      >
        <Pressable
          style={styles.overlay}
          onPress={() =>
            setMenuOpen(false)
          }
        >
          <View
            style={[
              styles.menu,
              {
                backgroundColor:
                  palette.card,
              },
            ]}
          >
            <Pressable
              style={styles.menuItem}
              onPress={openInfo}
            >
              <Ionicons
                name={
                  isGroup
                    ? 'people-outline'
                    : 'person-circle-outline'
                }
                size={22}
                color={palette.secondary}
              />

              <Text
                style={[
                  styles.menuText,
                  {
                    color: palette.text,
                  },
                ]}
              >
                {isGroup
                  ? 'Group info'
                  : 'View profile'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
            >
              <Ionicons
                name="search-outline"
                size={22}
                color={palette.secondary}
              />

              <Text
                style={[
                  styles.menuText,
                  {
                    color: palette.text,
                  },
                ]}
              >
                Search messages
              </Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={clearChat}
            >
              <Ionicons
                name="trash-outline"
                size={22}
                color="#CF5151"
              />

              <Text
                style={[
                  styles.menuText,
                  {
                    color: '#CF5151',
                  },
                ]}
              >
                Clear chat
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#E8F0F5',
  },

  header: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    borderBottomWidth: 1,
  },

  iconButton: {
    width: 39,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerPerson: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
    gap: 10,
  },

  headerAvatar: {
    height: 42,
    width: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarInitials: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700',
  },

  headerText: {
    flex: 1,
  },

  headerName: {
    fontSize: 17,
    fontWeight: '700',
  },

  headerStatus: {
    fontSize: 12,
    marginTop: 3,
  },

  searchBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
  },

  body: {
    flex: 1,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  messages: {
    flexGrow: 1,
    padding: 13,
    paddingTop: 16,
    paddingBottom: 23,
  },

  groupCard: {
    borderWidth: 1,
    borderRadius: 15,
    padding: 12,
    marginBottom: 16,
  },

  groupCardTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  groupTitle: {
    fontSize: 14,
    fontWeight: '700',
  },

  groupSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },

  memberStrip: {
    gap: 12,
    paddingTop: 13,
    paddingBottom: 2,
  },

  miniMember: {
    width: 70,
    gap: 5,
    alignItems: 'center',
  },

  miniAvatar: {
    width: 37,
    height: 37,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },

  miniInitials: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  miniName: {
    fontSize: 11,
    textAlign: 'center',
    width: 70,
  },

  dateSeparator: {
    alignSelf: 'center',
    borderRadius: 13,
    paddingVertical: 5,
    paddingHorizontal: 13,
    marginBottom: 18,
  },

  dateText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },

  empty: {
    marginTop: 72,
    alignItems: 'center',
    gap: 12,
  },

  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 7,
    marginBottom: 9,
  },

  senderAvatar: {
    height: 30,
    width: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  senderInitials: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },

  bubble: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: '83%',
    elevation: 1,
  },

  incoming: {
    borderBottomLeftRadius: 4,
  },

  outgoing: {
    borderBottomRightRadius: 4,
  },

  senderName: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 5,
  },

  bubbleFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: 5,
    gap: 4,
  },

  composer: {
    minHeight: 63,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 9,
  },

  attach: {
    width: 34,
    height: 43,
    alignItems: 'center',
    justifyContent: 'center',
  },

  composerInput: {
    flex: 1,
    minHeight: 43,
    maxHeight: 115,
    paddingVertical: 8,
    textAlignVertical: 'center',
  },

  sendButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  overlay: {
    flex: 1,
    alignItems: 'flex-end',
    paddingTop: 60,
    paddingRight: 12,
    backgroundColor:
      'rgba(17,35,49,0.25)',
  },

  menu: {
    width: 225,
    borderRadius: 14,
    paddingVertical: 7,
    elevation: 12,
  },

  menuItem: {
    paddingVertical: 14,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  menuText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
