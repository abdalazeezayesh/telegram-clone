
import { useEffect, useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

import {
  Keyboard,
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
  initialConversations1822,
  type Conversation1822,
} from '../data/conversations1822';

import {
  searchMessages1822,
  type SearchMessage1822,
} from '../data/searchMessages1822';

const SEARCH_HISTORY_KEY = '@telegram_1822_search_history_v1';

type SearchTab = 'all' | 'chats' | 'messages';

const SEARCH_TABS: {
  label: string;
  value: SearchTab;
}[] = [
  { label: 'All', value: 'all' },
  { label: 'Chats', value: 'chats' },
  { label: 'Messages', value: 'messages' },
];

const QUICK_SEARCHES = [
  'React Native',
  'meeting',
  'design',
];

export default function GlobalFindScreen() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const normalizedQuery = query.trim().toLowerCase();

  // Load recent searches from local storage.
  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const saved = await AsyncStorage.getItem(
          SEARCH_HISTORY_KEY
        );

        if (!active || !saved) return;

        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const validItems = parsed.filter(
            (item): item is string =>
              typeof item === 'string'
          );

          setRecentSearches(validItems.slice(0, 6));
        }
      } catch (error) {
        console.warn('Search history load failed:', error);
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  const matchedChats = useMemo(() => {
    if (!normalizedQuery) return [];

    return initialConversations1822.filter((conversation) => {
      const searchableText = [
        conversation.name,
        conversation.preview,
        conversation.kind,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const matchedMessages = useMemo(() => {
    if (!normalizedQuery) return [];

    return searchMessages1822.filter((message) => {
      const searchableText = [
        message.sender,
        message.text,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const showChats =
    activeTab === 'all' || activeTab === 'chats';

  const showMessages =
    activeTab === 'all' || activeTab === 'messages';

  const visibleResultCount =
    (showChats ? matchedChats.length : 0) +
    (showMessages ? matchedMessages.length : 0);

  async function rememberSearch(searchText: string) {
    const cleanText = searchText.trim();

    if (!cleanText) return;

    const updated = [
      cleanText,
      ...recentSearches.filter(
        (item) =>
          item.toLowerCase() !== cleanText.toLowerCase()
      ),
    ].slice(0, 6);

    setRecentSearches(updated);

    try {
      await AsyncStorage.setItem(
        SEARCH_HISTORY_KEY,
        JSON.stringify(updated)
      );
    } catch (error) {
      console.warn('Search history save failed:', error);
    }
  }

  async function clearHistory() {
    setRecentSearches([]);

    try {
      await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch (error) {
      console.warn('Clear search history failed:', error);
    }
  }

  
function handleOpenConversation(conversationId: string) {
  Keyboard.dismiss();
  void rememberSearch(query);

  const result = initialConversations1822.find(
    (item) => item.id === conversationId
  );

  if (result?.kind === 'channel') {
    router.push({
      pathname: '/channel-feed',
      params: {
        id: conversationId,
        name: result.name,
      },
    });
    return;
  }

  router.push({
    pathname: '/dialogue/[id]',
    params: {
      id: conversationId,
      name: result?.name ?? '',
    },
  });
}


  function handleQuickSearch(value: string) {
    setQuery(value);
    setActiveTab('all');
  }

  function renderChatResult(conversation: Conversation1822) {
    return (
      <Pressable
        key={conversation.id}
        onPress={() =>
          handleOpenConversation(conversation.id)
        }
        style={({ pressed }) => [
          styles.resultRow,
          pressed && styles.pressedRow,
        ]}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: conversation.avatarColor },
          ]}
        >
          {conversation.kind === 'group' ? (
            <Ionicons
              name="people"
              size={25}
              color="#FFFFFF"
            />
          ) : conversation.kind === 'channel' ? (
            <Ionicons
              name="megaphone"
              size={24}
              color="#FFFFFF"
            />
          ) : (
            <Text style={styles.avatarText}>
              {conversation.initials}
            </Text>
          )}
        </View>

        <View style={styles.resultDetails}>
          <View style={styles.resultNameRow}>
            <Text
              numberOfLines={1}
              style={styles.resultName}
            >
              {conversation.name}
            </Text>

            {conversation.muted ? (
              <Ionicons
                name="volume-mute-outline"
                size={15}
                color="#9BABBA"
              />
            ) : null}
          </View>

          <Text
            numberOfLines={1}
            style={styles.resultPreview}
          >
            {conversation.preview}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={19}
          color="#BCC8D0"
        />
      </Pressable>
    );
  }

  function renderMessageResult(message: SearchMessage1822) {
    const conversation = initialConversations1822.find(
      (item) => item.id === message.conversationId
    );

    return (
      <Pressable
        key={message.id}
        onPress={() =>
          handleOpenConversation(message.conversationId)
        }
        style={({ pressed }) => [
          styles.messageRow,
          pressed && styles.pressedRow,
        ]}
      >
        <View style={styles.messageIconCircle}>
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={23}
            color="#229ED9"
          />
        </View>

        <View style={styles.messageDetails}>
          <View style={styles.messageHeader}>
            <Text
              numberOfLines={1}
              style={styles.messageChatName}
            >
              {conversation?.name || 'Conversation'}
            </Text>

            <Text style={styles.messageTime}>
              {message.time}
            </Text>
          </View>

          <Text style={styles.senderName}>
            {message.sender}
          </Text>

          <Text
            style={styles.messageText}
            numberOfLines={2}
          >
            {message.text}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >
      <StatusBar barStyle="dark-content" />

      {/* Search Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color="#263744"
          />
        </Pressable>

        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={21}
            color="#879BA8"
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search chats or messages"
            placeholderTextColor="#9AAAB5"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => {
              void rememberSearch(query);
            }}
            returnKeyType="search"
            autoFocus
            autoCorrect={false}
            autoCapitalize="none"
            selectionColor="#229ED9"
          />

          {query.length > 0 ? (
            <Pressable
              onPress={() => setQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons
                name="close-circle"
                size={21}
                color="#9AAAB5"
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabBar}>
        {SEARCH_TABS.map((tab) => (
          <Pressable
            key={tab.value}
            style={[
              styles.tab,
              activeTab === tab.value && styles.activeTab,
            ]}
            onPress={() => setActiveTab(tab.value)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.value &&
                  styles.activeTabText,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        style={styles.resultsScroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!normalizedQuery ? (
          <>
            {/* Initial Empty Search State */}
            <View style={styles.welcomeArea}>
              <View style={styles.searchIllustration}>
                <Ionicons
                  name="search"
                  size={45}
                  color="#229ED9"
                />
              </View>

              <Text style={styles.welcomeTitle}>
                Find anything
              </Text>

              <Text style={styles.welcomeText}>
                Search people, groups, channels,
                {'\n'}
                and messages in your conversations.
              </Text>
            </View>

            {/* Recent Searches */}
            {recentSearches.length > 0 ? (
              <View style={styles.recentSection}>
                <View style={styles.sectionHeadingRow}>
                  <Text style={styles.sectionTitle}>
                    Recent Searches
                  </Text>

                  <Pressable onPress={clearHistory}>
                    <Text style={styles.clearHistoryText}>
                      Clear All
                    </Text>
                  </Pressable>
                </View>

                {recentSearches.map((item) => (
                  <Pressable
                    key={item}
                    style={styles.recentRow}
                    onPress={() => handleQuickSearch(item)}
                  >
                    <Ionicons
                      name="time-outline"
                      size={20}
                      color="#8295A3"
                    />

                    <Text style={styles.recentText}>
                      {item}
                    </Text>

                    <Ionicons
                      name="arrow-up-outline"
                      size={17}
                      color="#A6B4BE"
                    />
                  </Pressable>
                ))}
              </View>
            ) : null}

            {/* Quick Search Suggestions */}
            <View style={styles.quickSection}>
              <Text style={styles.sectionTitle}>
                Try searching
              </Text>

              <View style={styles.quickChips}>
                {QUICK_SEARCHES.map((item) => (
                  <Pressable
                    key={item}
                    style={styles.quickChip}
                    onPress={() => handleQuickSearch(item)}
                  >
                    <Ionicons
                      name="search-outline"
                      size={15}
                      color="#229ED9"
                    />

                    <Text style={styles.quickChipText}>
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        ) : (
          <>
            {/* Search Count */}
            <Text style={styles.resultsSummary}>
              {visibleResultCount} results for "{query.trim()}"
            </Text>

            {/* Chat Results */}
            {showChats && matchedChats.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeadingRow}>
                  <Text style={styles.sectionTitle}>
                    Chats
                  </Text>

                  <Text style={styles.sectionCount}>
                    {matchedChats.length}
                  </Text>
                </View>

                {matchedChats.map(renderChatResult)}
              </View>
            ) : null}

            {/* Message Results */}
            {showMessages && matchedMessages.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeadingRow}>
                  <Text style={styles.sectionTitle}>
                    Messages
                  </Text>

                  <Text style={styles.sectionCount}>
                    {matchedMessages.length}
                  </Text>
                </View>

                {matchedMessages.map(renderMessageResult)}
              </View>
            ) : null}

            {/* No Results */}
            {visibleResultCount === 0 ? (
              <View style={styles.noResults}>
                <Ionicons
                  name="search-outline"
                  size={55}
                  color="#BED0DC"
                />

                <Text style={styles.noResultsTitle}>
                  No results found
                </Text>

                <Text style={styles.noResultsDescription}>
                  Try a different name or keyword.
                </Text>

                <Pressable
                  style={styles.clearButton}
                  onPress={() => setQuery('')}
                >
                  <Text style={styles.clearButtonText}>
                    Clear Search
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    height: 65,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },

  backButton: {
    width: 41,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchBox: {
    flex: 1,
    height: 47,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: '#F1F5F7',
  },

  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: '#263744',
  },

  tabBar: {
    height: 53,
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E8EDF1',
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },

  activeTab: {
    borderBottomColor: '#229ED9',
  },

  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B9AA6',
  },

  activeTabText: {
    color: '#229ED9',
  },

  resultsScroll: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 35,
  },

  welcomeArea: {
    alignItems: 'center',
    paddingTop: 64,
    paddingHorizontal: 25,
    paddingBottom: 45,
  },

  searchIllustration: {
    width: 115,
    height: 115,
    borderRadius: 58,
    backgroundColor: '#EAF7FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  welcomeTitle: {
    marginTop: 22,
    fontSize: 23,
    fontWeight: '700',
    color: '#263744',
  },

  welcomeText: {
    textAlign: 'center',
    marginTop: 11,
    color: '#8B9BA7',
    lineHeight: 23,
    fontSize: 14,
  },

  recentSection: {
    paddingBottom: 23,
  },

  section: {
    marginBottom: 22,
  },

  sectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 21,
    paddingVertical: 13,
    backgroundColor: '#F7F9FA',
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#678092',
  },

  sectionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A7B4',
  },

  clearHistoryText: {
    color: '#229ED9',
    fontSize: 13,
    fontWeight: '600',
  },

  recentRow: {
    minHeight: 51,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 23,
    gap: 14,
  },

  recentText: {
    flex: 1,
    fontSize: 15,
    color: '#3B4F5C',
  },

  quickSection: {
    paddingHorizontal: 21,
    paddingTop: 10,
  },

  quickChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },

  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#EBF7FC',
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 18,
  },

  quickChipText: {
    fontSize: 13,
    color: '#238EBD',
    fontWeight: '600',
  },

  resultsSummary: {
    color: '#94A5B0',
    fontSize: 12,
    paddingHorizontal: 21,
    paddingVertical: 17,
  },

  resultRow: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 19,
    gap: 13,
  },

  pressedRow: {
    backgroundColor: '#F0F7FA',
  },

  avatar: {
    height: 51,
    width: 51,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  resultDetails: {
    flex: 1,
    gap: 7,
  },

  resultNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  resultName: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#273947',
  },

  resultPreview: {
    fontSize: 13,
    color: '#8899A5',
  },

  messageRow: {
    minHeight: 94,
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 19,
    paddingVertical: 15,
    gap: 13,
    borderBottomWidth: 0.5,
    borderBottomColor: '#EFF2F4',
  },

  messageIconCircle: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: '#EAF7FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  messageDetails: {
    flex: 1,
  },

  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  messageChatName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#273947',
  },

  messageTime: {
    color: '#A0ADB6',
    fontSize: 11,
  },

  senderName: {
    color: '#229ED9',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },

  messageText: {
    fontSize: 13,
    color: '#667B89',
    marginTop: 6,
    lineHeight: 20,
  },

  noResults: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 60,
  },

  noResultsTitle: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: '700',
    color: '#344B5A',
  },

  noResultsDescription: {
    marginTop: 10,
    color: '#91A2AD',
    fontSize: 14,
    textAlign: 'center',
  },

  clearButton: {
    marginTop: 26,
    paddingHorizontal: 23,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#229ED9',
  },

  clearButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
