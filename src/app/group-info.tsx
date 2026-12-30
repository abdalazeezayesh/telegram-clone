
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';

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
  contacts1822,
  type Contact1822,
} from '../data/contacts1822';

import {
  initialConversations1822,
} from '../data/conversations1822';

import {
  SAMPLE_GROUPS1822,
} from '../data/groupSamples1822';

import {
  loadCreatedGroups1822,
  loadGroupMuted1822,
  saveGroupMuted1822,
} from '../data/groups1822';

const BLUE = '#229ED9';

const INBOX_KEY = '@telegram_1822_chat_list_v1';

type GroupInfo = {
  id: string;
  name: string;
  avatarColor: string;
  description: string;
  members: Contact1822[];
  adminId: string | null;
  isCreated: boolean;
  createdAt: string | null;
  messagesCount: number;
};

function readInboxMute(
  raw: string | null,
  groupId: string,
  fallback: boolean
) {
  if (!raw) return fallback;

  try {
    const data: unknown = JSON.parse(raw);

    if (!Array.isArray(data)) return fallback;

    const match: unknown = data.find(
      (item) =>
        item &&
        typeof item === 'object' &&
        item.id === groupId
    );

    if (!match || typeof match !== 'object') {
      return fallback;
    }

    const muted = (
      match as { muted?: unknown }
    ).muted;

    return typeof muted === 'boolean'
      ? muted
      : fallback;
  } catch {
    return fallback;
  }
}

export default function GroupInfoScreen() {
  const { id } = useLocalSearchParams<{
    id?: string;
  }>();

  const groupId =
    typeof id === 'string' ? id : '';

  const [group, setGroup] =
    useState<GroupInfo | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [muted, setMuted] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  // Load group information every time screen opens.
  useFocusEffect(
    useCallback(() => {
      let active = true;

      setLoading(true);

      async function load() {
        try {
          const [
            createdGroups,
            rawInbox,
            rawMessages,
          ] = await Promise.all([
            loadCreatedGroups1822(),
            AsyncStorage.getItem(INBOX_KEY),
            AsyncStorage.getItem(
              `@telegram_1822_dialogue_${groupId}_v1`
            ),
          ]);

          const created = createdGroups.find(
            (item) => item.id === groupId
          );

          const sample =
            initialConversations1822.find(
              (item) =>
                item.id === groupId &&
                item.kind === 'group'
            );

          if (!active) return;

          if (!created && !sample) {
            setGroup(null);
            return;
          }

          // Members of created or sample groups.
          const demo =
            SAMPLE_GROUPS1822[groupId];

          const memberIds =
            created?.memberIds ??
            demo?.memberIds ??
            [];

          const members = memberIds
            .map((memberId) =>
              contacts1822.find(
                (person) =>
                  person.id === memberId
              )
            )
            .filter(
              (
                person
              ): person is Contact1822 =>
                person !== undefined
            );

          // Number of locally saved messages.
          let messagesCount = 0;

          try {
            const parsed: unknown =
              rawMessages
                ? JSON.parse(rawMessages)
                : [];

            if (Array.isArray(parsed)) {
              messagesCount = parsed.length;
            }
          } catch {
            messagesCount = 0;
          }

          // Load notification preference.
          const initialMuted = readInboxMute(
            rawInbox,
            groupId,
            sample?.muted ?? false
          );

          const savedMuted =
            await loadGroupMuted1822(
              groupId,
              initialMuted
            );

          if (!active) return;

          setMuted(savedMuted);

          setGroup({
            id: groupId,

            name:
              created?.name ??
              sample?.name ??
              'Group',

            avatarColor:
              sample?.avatarColor ?? BLUE,

            description: created
              ? 'A local demo group created with selected contacts.'
              : demo?.description ??
                'Demo group for this UI prototype.',

            members,

            adminId: created
              ? null
              : demo?.adminId ?? null,

            isCreated: Boolean(created),

            createdAt:
              created?.createdAt ?? null,

            messagesCount,
          });
        } catch (error) {
          console.warn(
            'Cannot load group information:',
            error
          );

          if (active) {
            Alert.alert(
              'Error',
              'Could not load the group details.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      void load();

      return () => {
        active = false;
      };
    }, [groupId])
  );

  // Toggle group notifications.
  async function toggleNotifications(
    enabled: boolean
  ) {
    if (!group || saving) return;

    const previous = muted;
    const nextMuted = !enabled;

    setMuted(nextMuted);
    setSaving(true);

    try {
      await saveGroupMuted1822(
        group.id,
        nextMuted
      );
    } catch (error) {
      console.warn(
        'Cannot change group notifications:',
        error
      );

      setMuted(previous);

      Alert.alert(
        'Error',
        'Could not save notification settings.'
      );
    } finally {
      setSaving(false);
    }
  }

  function openMember(member: Contact1822) {
    router.push({
      pathname: '/person/[id]',
      params: {
        id: member.id,
        name: member.name,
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
          style={styles.backButton}
          accessibilityLabel="Back"
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color="#294151"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Group Info
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            color={BLUE}
            size="large"
          />

          <Text style={styles.secondary}>
            Loading group...
          </Text>
        </View>
      ) : !group ? (
        <View style={styles.center}>
          <Ionicons
            name="alert-circle-outline"
            size={44}
            color="#9AB0BF"
          />

          <Text style={styles.secondary}>
            Group not found
          </Text>

          <Pressable
            onPress={() => router.back()}
          >
            <Text style={styles.blueText}>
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
            {/* Group Profile */}
            <View style={styles.hero}>
              <View
                style={[
                  styles.heroAvatar,
                  {
                    backgroundColor:
                      group.avatarColor,
                  },
                ]}
              >
                <Ionicons
                  name="people"
                  size={43}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.groupName}>
                {group.name}
              </Text>

              <Text style={styles.subtitle}>
                {group.members.length + 1}
                {' members · Local demo'}
              </Text>
            </View>

            {/* Statistics */}
            <View style={styles.statsCard}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>
                  {group.members.length + 1}
                </Text>

                <Text style={styles.statLabel}>
                  Members
                </Text>
              </View>

              <View style={styles.verticalDivider} />

              <View style={styles.stat}>
                <Text style={styles.statNumber}>
                  {group.messagesCount}
                </Text>

                <Text style={styles.statLabel}>
                  Saved messages
                </Text>
              </View>
            </View>

            {/* About */}
            <Text style={styles.sectionLabel}>
              ABOUT GROUP
            </Text>

            <View style={styles.card}>
              <View style={styles.infoRow}>
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color={BLUE}
                />

                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>
                    Description
                  </Text>

                  <Text style={styles.rowSubtitle}>
                    {group.description}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <Ionicons
                  name="calendar-outline"
                  size={22}
                  color={BLUE}
                />

                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>
                    Created
                  </Text>

                  <Text style={styles.rowSubtitle}>
                    {group.createdAt
                      ? new Date(
                          group.createdAt
                        ).toLocaleDateString('en-US')
                      : 'Preloaded sample group'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Notifications */}
            <Text style={styles.sectionLabel}>
              NOTIFICATIONS
            </Text>

            <View style={styles.card}>
              <View style={styles.infoRow}>
                <Ionicons
                  name={
                    muted
                      ? 'notifications-off-outline'
                      : 'notifications-outline'
                  }
                  size={23}
                  color={BLUE}
                />

                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>
                    Notifications
                  </Text>

                  <Text style={styles.rowSubtitle}>
                    {muted ? 'Muted' : 'Enabled'}
                    {' · Demo setting'}
                  </Text>
                </View>

                <Switch
                  value={!muted}
                  disabled={saving}
                  onValueChange={(enabled) => {
                    void toggleNotifications(
                      enabled
                    );
                  }}
                  trackColor={{
                    false: '#DCE8EE',
                    true: '#A3DDF5',
                  }}
                  thumbColor={
                    !muted ? BLUE : '#8AA1AD'
                  }
                  accessibilityLabel="Group notifications"
                />
              </View>
            </View>

            {/* Shared Media */}
            <Text style={styles.sectionLabel}>
              SHARED MEDIA
            </Text>

            <Pressable
              style={[
                styles.card,
                styles.infoRow,
              ]}
              onPress={() =>
                router.push({
                  pathname:
                    '/shared-content/[id]',
                  params: {
                    id: group.id,
                    name: group.name,
                    tab: 'media',
                  },
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Open group shared media"
            >
              <Ionicons
                name="images-outline"
                size={23}
                color={BLUE}
              />

              <View style={styles.flex}>
                <Text style={styles.rowTitle}>
                  Media, Files and Links
                </Text>

                <Text style={styles.rowSubtitle}>
                  View sample shared content
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={19}
                color="#A3B5C1"
              />
            </Pressable>

            {/* Member List */}
            <Text style={styles.sectionLabel}>
              MEMBERS ({group.members.length + 1})
            </Text>

            <View style={styles.card}>
              {/* Current User */}
              <View style={styles.memberRow}>
                <View
                  style={[
                    styles.memberAvatar,
                    { backgroundColor: BLUE },
                  ]}
                >
                  <Ionicons
                    name="person"
                    size={21}
                    color="#FFFFFF"
                  />
                </View>

                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>
                    You
                  </Text>

                  <Text style={styles.rowSubtitle}>
                    {group.isCreated
                      ? 'Creator · Administrator'
                      : 'Local demo member'}
                  </Text>
                </View>

                {group.isCreated && (
                  <Text style={styles.adminBadge}>
                    ADMIN
                  </Text>
                )}
              </View>

              {/* Group Members */}
              {group.members.map((person) => (
                <Pressable
                  key={person.id}
                  style={[
                    styles.memberRow,
                    styles.memberDivider,
                  ]}
                  onPress={() =>
                    openMember(person)
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`View ${person.name}'s profile`}
                >
                  <View
                    style={[
                      styles.memberAvatar,
                      {
                        backgroundColor:
                          person.avatarColor,
                      },
                    ]}
                  >
                    <Text style={styles.initials}>
                      {person.initials}
                    </Text>
                  </View>

                  <View style={styles.flex}>
                    <Text style={styles.rowTitle}>
                      {person.name}
                    </Text>

                    <Text style={styles.rowSubtitle}>
                      {person.lastSeen}
                    </Text>
                  </View>

                  {group.adminId === person.id ? (
                    <Text style={styles.adminBadge}>
                      ADMIN
                    </Text>
                  ) : (
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#A3B5C1"
                    />
                  )}
                </Pressable>
              ))}
            </View>

            <Text style={styles.note}>
              Members and messages are local demo data.
              This app is not connected to Telegram.
            </Text>
          </ScrollView>

          {/* Back to Group Chat */}
          <View style={styles.footer}>
            <Pressable
              onPress={() => router.back()}
              style={styles.chatButton}
            >
              <Ionicons
                name="chatbubbles-outline"
                size={20}
                color="#FFFFFF"
              />

              <Text style={styles.chatButtonText}>
                View Group Chat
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
    backgroundColor: '#F3F8FA',
  },

  header: {
    height: 65,
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#E6EEF2',
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },

  backButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    color: '#294151',
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 6,
  },

  content: {
    paddingHorizontal: 16,
    paddingBottom: 26,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },

  secondary: {
    fontSize: 14,
    color: '#8AA0AD',
  },

  blueText: {
    color: BLUE,
    fontWeight: '700',
  },

  hero: {
    alignItems: 'center',
    paddingTop: 25,
    paddingBottom: 22,
  },

  heroAvatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },

  groupName: {
    fontSize: 21,
    fontWeight: '700',
    color: '#283E4C',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 13,
    color: '#899FAE',
    marginTop: 6,
  },

  statsCard: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    borderRadius: 15,
    paddingVertical: 15,
    marginBottom: 4,
  },

  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },

  statNumber: {
    fontSize: 21,
    fontWeight: '800',
    color: BLUE,
  },

  statLabel: {
    fontSize: 12,
    color: '#8AA0AD',
  },

  verticalDivider: {
    width: 1,
    backgroundColor: '#E8F0F4',
  },

  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#7C9DAC',
    letterSpacing: 0.7,
    marginTop: 23,
    marginBottom: 9,
    marginLeft: 5,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
  },

  flex: {
    flex: 1,
  },

  rowTitle: {
    color: '#2F4857',
    fontSize: 15,
    fontWeight: '600',
  },

  rowSubtitle: {
    color: '#91A5AF',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 3,
  },

  divider: {
    height: 1,
    backgroundColor: '#EFF3F5',
    marginLeft: 50,
  },

  memberRow: {
    minHeight: 66,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
  },

  memberDivider: {
    borderTopWidth: 1,
    borderTopColor: '#EEF3F5',
  },

  memberAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },

  initials: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  adminBadge: {
    color: BLUE,
    backgroundColor: '#E6F6FF',
    overflow: 'hidden',
    borderRadius: 7,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 7,
    paddingVertical: 5,
  },

  note: {
    textAlign: 'center',
    color: '#9AADB9',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 24,
    paddingHorizontal: 20,
  },

  footer: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E6EEF2',
  },

  chatButton: {
    backgroundColor: BLUE,
    borderRadius: 25,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  chatButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
