
import { useCallback, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';

import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  channelToConversation1822,
  loadCreatedChannels1822,
} from '../data/channels1822';

import {
  initialConversations1822,
  type Conversation1822,
} from '../data/conversations1822';

import {
  getChannelSampleLink1822,
  getChannelSubscribers1822,
} from '../data/channelSamples1822';

import {
  loadChannelMuted1822,
  saveChannelMuted1822,
} from '../data/channelNotifications1822';

const BLUE = '#229ED9';
const TEAL = '#45A8A5';
const CHAT_LIST_KEY = '@telegram_1822_chat_list_v1';

type ChannelDetails = {
  id: string;
  name: string;
  description: string;
  category: string;
  subscriberCount: number;
  sampleLink: string;
  isCreated: boolean;
  createdAt?: string;
  conversation: Conversation1822;
};

function savedConversations(
  value: string | null
): Conversation1822[] {
  if (!value) return [];

  try {
    const parsed: unknown = JSON.parse(value);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is Conversation1822 =>
        item !== null &&
        typeof item === 'object' &&
        typeof item.id === 'string'
    );
  } catch {
    return [];
  }
}

export default function ChannelInfoScreen() {
  const params = useLocalSearchParams<{
    id?: string;
  }>();

  const channelId =
    typeof params.id === 'string'
      ? params.id
      : '';

  const postsKey =
    `@telegram_1822_channel_posts_${channelId}_v1`;

  const [channel, setChannel] =
    useState<ChannelDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [postCount, setPostCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setLoading(true);

      async function loadDetails() {
        try {
          const [
            createdChannels,
            rawInbox,
            rawPosts,
          ] = await Promise.all([
            loadCreatedChannels1822(),
            AsyncStorage.getItem(CHAT_LIST_KEY),
            AsyncStorage.getItem(postsKey),
          ]);

          if (!active) return;

          const created = createdChannels.find(
            (item) => item.id === channelId
          );

          const demo =
            initialConversations1822.find(
              (item) =>
                item.id === channelId &&
                item.kind === 'channel'
            );

          if (!created && !demo) {
            setChannel(null);
            return;
          }

          const conversation = created
            ? channelToConversation1822(created)
            : demo!;

          const savedItem = savedConversations(
            rawInbox
          ).find(
            (entry) => entry.id === channelId
          );

          const previousValue =
            typeof savedItem?.muted === 'boolean'
              ? savedItem.muted
              : conversation.muted;

          const latestMuted =
            await loadChannelMuted1822(
              channelId,
              previousValue
            );

          if (!active) return;

          setMuted(latestMuted);

          const details: ChannelDetails = created
            ? {
                id: created.id,
                name: created.name,
                description: created.description,
                category: created.isPublic
                  ? 'Public channel'
                  : 'Private channel',
                subscriberCount:
                  getChannelSubscribers1822(
                    created.id
                  ),
                sampleLink:
                  getChannelSampleLink1822(
                    created.id,
                    created.isPublic
                  ),
                isCreated: true,
                createdAt: created.createdAt,
                conversation,
              }
            : {
                id: demo!.id,
                name: demo!.name,
                description: demo!.preview,
                category: 'Sample channel',
                subscriberCount:
                  getChannelSubscribers1822(
                    demo!.id
                  ),
                sampleLink:
                  getChannelSampleLink1822(
                    demo!.id,
                    true
                  ),
                isCreated: false,
                conversation,
              };

          setChannel(details);

          let count = created ? 0 : 2;

          if (rawPosts !== null) {
            try {
              const parsed: unknown =
                JSON.parse(rawPosts);

              if (Array.isArray(parsed)) {
                count = parsed.length;
              }
            } catch {
              // Keep the default sample count.
            }
          }

          setPostCount(count);
        } catch (error) {
          console.warn(
            'Channel information load failed:',
            error
          );

          if (active) {
            Alert.alert(
              'Error',
              'Could not load channel information.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      void loadDetails();

      return () => {
        active = false;
      };
    }, [channelId, postsKey])
  );

  async function changeNotifications(
    enabled: boolean
  ) {
    if (!channel || saving) return;

    const nextMuted = !enabled;
    const previous = muted;

    setMuted(nextMuted);
    setSaving(true);

    try {
      await saveChannelMuted1822(
        channelId,
        nextMuted
      );
    } catch (error) {
      console.warn(
        'Channel notification update failed:',
        error
      );

      setMuted(previous);

      Alert.alert(
        'Error',
        'Could not update notifications. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top', 'bottom']}
    >
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Back to channel"
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#263744"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Channel Info
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            color={BLUE}
            size="large"
          />

          <Text style={styles.smallText}>
            Loading channel...
          </Text>
        </View>
      ) : !channel ? (
        <View style={styles.center}>
          <Ionicons
            name="alert-circle-outline"
            size={48}
            color="#A2B5C0"
          />

          <Text style={styles.notFound}>
            Channel not found
          </Text>

          <Pressable
            onPress={() => router.back()}
          >
            <Text style={styles.link}>
              Go back
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Channel Profile */}
            <View style={styles.hero}>
              <View style={styles.avatar}>
                <Ionicons
                  name="megaphone"
                  size={41}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.channelName}>
                {channel.name}
              </Text>

              <Text style={styles.channelType}>
                {channel.category}
              </Text>
            </View>

            {/* Statistics */}
            <View style={styles.metrics}>
              <View style={styles.metric}>
                <Text style={styles.metricValue}>
                  {postCount}
                </Text>

                <Text style={styles.metricLabel}>
                  Posts
                </Text>
              </View>

              <View style={styles.metricDivider} />

              <View style={styles.metric}>
                <Text style={styles.metricValue}>
                  {channel.subscriberCount.toLocaleString(
                    'en-US'
                  )}
                </Text>

                <Text style={styles.metricLabel}>
                  Subscribers (sample)
                </Text>
              </View>
            </View>

            {/* About Channel */}
            <Text style={styles.sectionLabel}>
              ABOUT CHANNEL
            </Text>

            <View style={styles.card}>
              {/* Description */}
              <View style={styles.detailRow}>
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color={TEAL}
                />

                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>
                    Description
                  </Text>

                  <Text style={styles.rowDescription}>
                    {channel.description ||
                      'No description added yet.'}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Channel Type */}
              <View style={styles.detailRow}>
                <Ionicons
                  name="globe-outline"
                  size={22}
                  color={TEAL}
                />

                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>
                    Channel type
                  </Text>

                  <Text style={styles.rowDescription}>
                    {channel.category}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Channel Link */}
              <View style={styles.detailRow}>
                <Ionicons
                  name="link-outline"
                  size={22}
                  color={TEAL}
                />

                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>
                    Channel link
                  </Text>

                  <Text style={styles.rowDescription}>
                    {channel.sampleLink}
                    {' · Example only, not a real link'}
                  </Text>
                </View>
              </View>

              {/* Creation Date */}
              {channel.isCreated &&
              channel.createdAt ? (
                <>
                  <View style={styles.divider} />

                  <View style={styles.detailRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={22}
                      color={TEAL}
                    />

                    <View style={styles.flex}>
                      <Text style={styles.rowTitle}>
                        Created
                      </Text>

                      <Text style={styles.rowDescription}>
                        {new Date(
                          channel.createdAt
                        ).toLocaleDateString('en-US')}
                      </Text>
                    </View>
                  </View>
                </>
              ) : null}
            </View>

            {/* Settings */}
            <Text style={styles.sectionLabel}>
              SETTINGS
            </Text>

            <View style={styles.card}>
              <View style={styles.detailRow}>
                <Ionicons
                  name={
                    muted
                      ? 'notifications-off-outline'
                      : 'notifications-outline'
                  }
                  size={23}
                  color={TEAL}
                />

                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>
                    Notifications
                  </Text>

                  <Text style={styles.rowDescription}>
                    {muted ? 'Muted' : 'Enabled'}
                    {' · Local setting'}
                  </Text>
                </View>

                <Switch
                  value={!muted}
                  onValueChange={(enabled) =>
                    void changeNotifications(enabled)
                  }
                  disabled={saving}
                  trackColor={{
                    false: '#D7E3E9',
                    true: '#A9E4F8',
                  }}
                  thumbColor={
                    !muted ? BLUE : '#8DA3AF'
                  }
                  accessibilityLabel="Channel notifications"
                />
              </View>
            </View>

            <Text style={styles.note}>
              This is an educational Telegram-inspired app.
              Channel data, posts and notification preferences
              are stored on this device.
            </Text>
          </ScrollView>

          {/* View Channel */}
          <View style={styles.footer}>
            <Pressable
              style={styles.openButton}
              onPress={() => router.back()}
              accessibilityLabel="Return to channel posts"
            >
              <Ionicons
                name="newspaper-outline"
                size={20}
                color="#FFFFFF"
              />

              <Text style={styles.openButtonText}>
                View Channel
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F8FA',
  },

  header: {
    backgroundColor: '#FFFFFF',
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E6EDF2',
    paddingHorizontal: 10,
  },

  backButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#263744',
    marginLeft: 8,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 13,
  },

  smallText: {
    color: '#91A4B0',
    fontSize: 13,
  },

  notFound: {
    color: '#4E6675',
    fontWeight: '700',
    fontSize: 18,
  },

  link: {
    color: BLUE,
    fontWeight: '700',
    fontSize: 14,
  },

  content: {
    paddingBottom: 34,
  },

  hero: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingTop: 27,
    paddingBottom: 25,
    paddingHorizontal: 20,
  },

  avatar: {
    width: 93,
    height: 93,
    borderRadius: 47,
    backgroundColor: TEAL,
    justifyContent: 'center',
    alignItems: 'center',
  },

  channelName: {
    fontSize: 23,
    fontWeight: '700',
    color: '#253F4F',
    textAlign: 'center',
    marginTop: 14,
  },

  channelType: {
    marginTop: 6,
    color: '#8699A6',
    fontSize: 13,
  },

  metrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 17,
    marginBottom: 13,
    borderTopWidth: 1,
    borderTopColor: '#EFF4F7',
  },

  metric: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  metricValue: {
    color: TEAL,
    fontSize: 23,
    fontWeight: '700',
  },

  metricLabel: {
    color: '#8A9AA6',
    fontSize: 12,
    fontWeight: '500',
  },

  metricDivider: {
    height: 37,
    width: 1,
    backgroundColor: '#E9F0F3',
  },

  sectionLabel: {
    color: '#77909F',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginLeft: 19,
    marginTop: 15,
    marginBottom: 9,
  },

  card: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 19,
  },

  detailRow: {
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 15,
  },

  flex: {
    flex: 1,
  },

  rowTitle: {
    color: '#2D4554',
    fontSize: 15,
    fontWeight: '600',
  },

  rowDescription: {
    color: '#8D9FA9',
    fontSize: 13,
    marginTop: 5,
    lineHeight: 19,
  },

  divider: {
    marginLeft: 36,
    height: 1,
    backgroundColor: '#EDF2F5',
  },

  note: {
    paddingHorizontal: 25,
    marginTop: 19,
    fontSize: 12,
    lineHeight: 19,
    color: '#95A6B1',
    textAlign: 'center',
  },

  footer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E6EEF2',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  openButton: {
    backgroundColor: BLUE,
    minHeight: 49,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },

  openButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
