
import { useEffect, useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';

import {
  ActivityIndicator,
  Alert,
  Image,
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

import { loadCreatedChannels1822 } from '../data/channels1822';
import { getChannelSubscribers1822 } from '../data/channelSamples1822';
import { initialConversations1822 } from '../data/conversations1822';

type Reaction = '👍' | '❤️' | '🔥';

const REACTIONS: Reaction[] = ['👍', '❤️', '🔥'];
const BLUE = '#229ED9';
const TEAL = '#45A8A5';

type Post = {
  id: string;
  text: string;
  createdAt: string;
  imageUrl?: string;
  views: number;
  reactions: Record<Reaction, number>;
  myReaction: Reaction | null;
};

type ChannelInfo = {
  id: string;
  name: string;
  description: string;
  type: string;
  createdByUser: boolean;
};

function emptyReactions(): Record<Reaction, number> {
  return { '👍': 0, '❤️': 0, '🔥': 0 };
}

function samplePosts(id: string, preview: string): Post[] {
  const now = Date.now();

  return [
    {
      id: `${id}-sample-photo`,
      text: 'A little inspiration for today! ✨',
      imageUrl: 'https://picsum.photos/id/1018/900/520',
      createdAt: new Date(now - 90 * 60_000).toISOString(),
      views: 352,
      reactions: { '👍': 12, '❤️': 8, '🔥': 4 },
      myReaction: null,
    },
    {
      id: `${id}-sample-text`,
      text: preview || 'Welcome to our channel!',
      createdAt: new Date(now - 180 * 60_000).toISOString(),
      views: 246,
      reactions: { '👍': 9, '❤️': 3, '🔥': 1 },
      myReaction: null,
    },
  ];
}

function isPost(value: unknown): value is Post {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value)
  ) {
    return false;
  }

  const item = value as Partial<Post>;

  return (
    typeof item.id === 'string' &&
    typeof item.text === 'string' &&
    typeof item.createdAt === 'string' &&
    typeof item.views === 'number' &&
    !!item.reactions &&
    typeof item.reactions === 'object' &&
    REACTIONS.every(
      (r) => typeof item.reactions?.[r] === 'number'
    ) &&
    (
      item.myReaction === null ||
      REACTIONS.includes(item.myReaction as Reaction)
    )
  );
}

function displayTime(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function ChannelFeedScreen() {
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
  }>();

  const channelId =
    typeof params.id === 'string' ? params.id : '';

  const postKey =
    `@telegram_1822_channel_posts_${channelId}_v1`;

  const chatKey =
    `@telegram_1822_dialogue_${channelId}_v1`;

  const [channel, setChannel] =
    useState<ChannelInfo | null>(null);

  const [posts, setPosts] = useState<Post[]>([]);
  const [readyId, setReadyId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [failedImages, setFailedImages] =
    useState<string[]>([]);

  // Load channel and saved posts.
  useEffect(() => {
    let active = true;

    setLoading(true);
    setReadyId(null);
    setChannel(null);
    setPosts([]);

    async function loadChannel() {
      try {
        const [created, stored] = await Promise.all([
          loadCreatedChannels1822(),
          AsyncStorage.getItem(postKey),
        ]);

        if (!active) return;

        const custom = created.find(
          (item) => item.id === channelId
        );

        const demo = initialConversations1822.find(
          (item) =>
            item.id === channelId &&
            item.kind === 'channel'
        );

        if (!custom && !demo) return;

        setChannel(
          custom
            ? {
                id: custom.id,
                name: custom.name,
                description: custom.description,
                type: custom.isPublic
                  ? 'Public channel'
                  : 'Private channel',
                createdByUser: true,
              }
            : {
                id: demo!.id,
                name: demo!.name,
                description: demo!.preview,
                type: 'Demo channel',
                createdByUser: false,
              }
        );

        let restored: Post[] | null = null;

        if (stored) {
          try {
            const parsed: unknown = JSON.parse(stored);

            if (Array.isArray(parsed)) {
              restored = parsed.filter(isPost);
            }
          } catch (error) {
            console.warn(
              'Invalid channel posts:',
              error
            );
          }
        }

        setPosts(
          restored ??
            (demo
              ? samplePosts(demo.id, demo.preview)
              : [])
        );

        setReadyId(channelId);
      } catch (error) {
        console.warn(
          'Could not load channel:',
          error
        );

        if (active) {
          Alert.alert(
            'Error',
            'Could not load this channel.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadChannel();

    return () => {
      active = false;
    };
  }, [channelId, postKey]);

  // Persist posts and reactions.
  useEffect(() => {
    if (readyId !== channelId || !channel) return;

    AsyncStorage.setItem(
      postKey,
      JSON.stringify(posts)
    ).catch((error) => {
      console.warn(
        'Could not save channel posts:',
        error
      );
    });
  }, [posts, readyId, channelId, channel, postKey]);

  const postCount = posts.length;
  const subscriberCount = channel
    ? getChannelSubscribers1822(channel.id)
    : 0;

  const subtitle = useMemo(
    () =>
      `${subscriberCount.toLocaleString('en-US')} ` +
      `subscriber${subscriberCount === 1 ? '' : 's'} · ` +
      `${postCount} post${postCount === 1 ? '' : 's'}`,
    [subscriberCount, postCount]
  );

  // Toggle a reaction on a post.
  function reactToPost(
    postId: string,
    reaction: Reaction
  ) {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== postId) return post;

        const oldReaction = post.myReaction;
        const counts = { ...post.reactions };

        if (oldReaction) {
          counts[oldReaction] = Math.max(
            0,
            counts[oldReaction] - 1
          );
        }

        if (oldReaction !== reaction) {
          counts[reaction] += 1;
        }

        return {
          ...post,
          reactions: counts,
          myReaction:
            oldReaction === reaction
              ? null
              : reaction,
        };
      })
    );
  }

  // Publish a local demo post.
  async function publish() {
    const text = draft.trim();

    if (
      !text ||
      !channel?.createdByUser ||
      publishing
    ) {
      return;
    }

    setPublishing(true);

    const post: Post = {
      id: `post-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`,
      text,
      createdAt: new Date().toISOString(),
      views: 0,
      reactions: emptyReactions(),
      myReaction: null,
    };

    try {
      const next = [post, ...posts];

      const raw = await AsyncStorage.getItem(
        chatKey
      );

      let dialogue: unknown[] = [];

      if (raw) {
        try {
          const parsed: unknown = JSON.parse(raw);

          if (Array.isArray(parsed)) {
            dialogue = parsed;
          }
        } catch {
          dialogue = [];
        }
      }

      // Save posts and Inbox-compatible previews.
      await AsyncStorage.multiSet([
        [
          postKey,
          JSON.stringify(next),
        ],
        [
          chatKey,
          JSON.stringify([
            ...dialogue,
            {
              id: post.id,
              sender: 'me',
              text: post.text,
              createdAt: post.createdAt,
            },
          ]),
        ],
      ]);

      setPosts(next);
      setDraft('');
      setComposerOpen(false);
    } catch (error) {
      console.warn(
        'Could not publish post:',
        error
      );

      Alert.alert(
        'Error',
        'The post could not be saved. Try again.'
      );
    } finally {
      setPublishing(false);
    }
  }

  // Open Screen 17 — Channel Information.
  function showInfo() {
    if (!channel) return;

    router.push({
      pathname: '/channel-info',
      params: {
        id: channel.id,
      },
    });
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
          onPress={() => router.back()}
          style={styles.iconButton}
          accessibilityLabel="Back"
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color="#263744"
          />
        </Pressable>

        <Pressable
          style={styles.headerDetails}
          onPress={showInfo}
          accessibilityLabel="Channel information"
        >
          <View style={styles.avatar}>
            <Ionicons
              name="megaphone"
              size={25}
              color="#FFFFFF"
            />
          </View>

          <View style={styles.headerCopy}>
            <Text
              numberOfLines={1}
              style={styles.headerTitle}
            >
              {channel?.name ?? 'Channel'}
            </Text>

            <Text
              numberOfLines={1}
              style={styles.headerSubtitle}
            >
              {subtitle}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={showInfo}
          style={styles.iconButton}
          accessibilityLabel="Channel details"
        >
          <Ionicons
            name="information-circle-outline"
            size={25}
            color="#526A79"
          />
        </Pressable>
      </View>

      {/* Feed */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            color={BLUE}
            size="large"
          />

          <Text style={styles.subtle}>
            Loading channel...
          </Text>
        </View>
      ) : !channel ? (
        <View style={styles.center}>
          <Ionicons
            name="alert-circle-outline"
            size={45}
            color="#97ADBA"
          />

          <Text style={styles.emptyTitle}>
            Channel not found
          </Text>

          <Pressable onPress={() => router.back()}>
            <Text style={styles.backLink}>
              Go back
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.feed}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.channelNotice}>
              <Ionicons
                name="megaphone-outline"
                size={17}
                color={TEAL}
              />

              <Text style={styles.noticeText}>
                Channel posts · Local demo
              </Text>
            </View>

            {/* Empty Channel */}
            {posts.length === 0 && (
              <View style={styles.emptyPosts}>
                <Ionicons
                  name="newspaper-outline"
                  size={52}
                  color="#AFC7D3"
                />

                <Text style={styles.emptyTitle}>
                  No posts yet
                </Text>

                <Text style={styles.subtle}>
                  {channel.createdByUser
                    ? 'Use New Post to publish the first update.'
                    : 'No sample posts found.'}
                </Text>
              </View>
            )}

            {/* Channel Posts */}
            {posts.map((post) => (
              <View
                key={post.id}
                style={styles.postCard}
              >
                <View style={styles.postHeading}>
                  <View style={styles.postAvatar}>
                    <Ionicons
                      name="megaphone"
                      size={18}
                      color="#FFFFFF"
                    />
                  </View>

                  <View style={styles.postHeadingCopy}>
                    <Text
                      numberOfLines={1}
                      style={styles.postAuthor}
                    >
                      {channel.name}
                    </Text>

                    <Text style={styles.postDate}>
                      {displayTime(post.createdAt)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.postBody}>
                  {post.text}
                </Text>

                {/* Sample Image */}
                {!!post.imageUrl &&
                  (failedImages.includes(post.id) ? (
                    <View style={styles.imageFallback}>
                      <Ionicons
                        name="image-outline"
                        size={35}
                        color="#9DB4C0"
                      />

                      <Text style={styles.subtle}>
                        Sample photo requires internet
                      </Text>
                    </View>
                  ) : (
                    <Image
                      source={{ uri: post.imageUrl }}
                      style={styles.postImage}
                      resizeMode="cover"
                      onError={() =>
                        setFailedImages((current) => [
                          ...current,
                          post.id,
                        ])
                      }
                    />
                  ))}

                {/* Views and Reactions */}
                <View style={styles.postFooter}>
                  <View style={styles.views}>
                    <Ionicons
                      name="eye-outline"
                      size={17}
                      color="#8EA0AC"
                    />

                    <Text style={styles.viewsText}>
                      {post.views} views
                    </Text>
                  </View>

                  <View style={styles.reactionRow}>
                    {REACTIONS.map((reaction) => (
                      <Pressable
                        key={reaction}
                        style={[
                          styles.reaction,
                          post.myReaction === reaction &&
                            styles.selectedReaction,
                        ]}
                        onPress={() =>
                          reactToPost(
                            post.id,
                            reaction
                          )
                        }
                        accessibilityLabel={`React ${reaction}`}
                      >
                        <Text style={styles.emoji}>
                          {reaction}
                        </Text>

                        <Text style={styles.reactionCount}>
                          {post.reactions[reaction]}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* New Post for Created Channels */}
          {channel.createdByUser && (
            <View style={styles.footer}>
              <Pressable
                style={styles.newPostButton}
                onPress={() =>
                  setComposerOpen(true)
                }
              >
                <Ionicons
                  name="create-outline"
                  size={20}
                  color="#FFFFFF"
                />

                <Text style={styles.newPostLabel}>
                  New Post
                </Text>
              </Pressable>
            </View>
          )}
        </>
      )}

      {/* New Post Modal */}
      <Modal
        visible={composerOpen}
        animationType="slide"
        transparent
        onRequestClose={() =>
          setComposerOpen(false)
        }
      >
        <KeyboardAvoidingView
          style={styles.modalRoot}
          behavior={
            Platform.OS === 'ios'
              ? 'padding'
              : undefined
          }
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() =>
              setComposerOpen(false)
            }
          />

          <View style={styles.composerCard}>
            <View style={styles.modalHeading}>
              <Text style={styles.modalTitle}>
                Create a post
              </Text>

              <Pressable
                onPress={() =>
                  setComposerOpen(false)
                }
                accessibilityLabel="Close composer"
              >
                <Ionicons
                  name="close"
                  size={24}
                  color="#5E7382"
                />
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Write your channel update..."
              placeholderTextColor="#9BAAB5"
              value={draft}
              onChangeText={setDraft}
              multiline
              maxLength={500}
              textAlignVertical="top"
            />

            <Text style={styles.counter}>
              {draft.length}/500
            </Text>

            <Pressable
              style={[
                styles.publishButton,
                (!draft.trim() || publishing) &&
                  styles.disabled,
              ]}
              disabled={
                !draft.trim() || publishing
              }
              onPress={() => void publish()}
            >
              <Ionicons
                name="send"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.publishText}>
                {publishing
                  ? 'Publishing...'
                  : 'Publish Post'}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#EDF3F7',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    minHeight: 66,
    borderBottomWidth: 1,
    borderBottomColor: '#E6EDF2',
  },

  iconButton: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerDetails: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: TEAL,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerCopy: {
    flex: 1,
    gap: 4,
  },

  headerTitle: {
    color: '#263744',
    fontWeight: '700',
    fontSize: 17,
  },

  headerSubtitle: {
    color: '#879AA7',
    fontSize: 12,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 13,
    padding: 25,
  },

  feed: {
    padding: 14,
    paddingBottom: 38,
    gap: 13,
    flexGrow: 1,
  },

  channelNotice: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 7,
  },

  noticeText: {
    color: '#6A8997',
    fontSize: 12,
    fontWeight: '600',
  },

  emptyPosts: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
    gap: 10,
  },

  emptyTitle: {
    fontSize: 18,
    color: '#4B6675',
    fontWeight: '700',
  },

  subtle: {
    color: '#8DA2B0',
    fontSize: 13,
    textAlign: 'center',
  },

  backLink: {
    color: BLUE,
    fontWeight: '700',
    marginTop: 10,
  },

  postCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 14,
    gap: 13,
    borderWidth: 1,
    borderColor: '#E5EDF2',
  },

  postHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  postAvatar: {
    height: 36,
    width: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: TEAL,
  },

  postHeadingCopy: {
    flex: 1,
    gap: 2,
  },

  postAuthor: {
    color: '#26485A',
    fontWeight: '700',
    fontSize: 14,
  },

  postDate: {
    color: '#98A7B0',
    fontSize: 11,
  },

  postBody: {
    color: '#2F4250',
    fontSize: 15,
    lineHeight: 23,
  },

  postImage: {
    width: '100%',
    height: 175,
    borderRadius: 10,
    backgroundColor: '#DBE6EC',
  },

  imageFallback: {
    height: 175,
    borderRadius: 10,
    backgroundColor: '#EFF4F7',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },

  views: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  viewsText: {
    color: '#8FA1AC',
    fontSize: 12,
  },

  reactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  reaction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#F4F7F9',
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 15,
  },

  selectedReaction: {
    backgroundColor: '#E0F4FC',
    borderWidth: 1,
    borderColor: BLUE,
  },

  emoji: {
    fontSize: 14,
  },

  reactionCount: {
    fontSize: 11,
    color: '#557283',
  },

  footer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: '#E4EDF2',
  },

  newPostButton: {
    backgroundColor: BLUE,
    borderRadius: 25,
    height: 47,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
  },

  newPostLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },

  modalBackdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },

  composerCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    paddingBottom: 30,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    gap: 12,
  },

  modalHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#294656',
  },

  input: {
    minHeight: 135,
    borderWidth: 1,
    borderColor: '#DFE8ED',
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 15,
    color: '#284350',
    backgroundColor: '#FAFCFD',
  },

  counter: {
    textAlign: 'right',
    color: '#98ABB5',
    fontSize: 11,
  },

  publishButton: {
    backgroundColor: BLUE,
    borderRadius: 23,
    height: 47,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  publishText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },

  disabled: {
    backgroundColor: '#B9CAD6',
  },
});
