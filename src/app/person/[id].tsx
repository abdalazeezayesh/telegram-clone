
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';

import {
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
import { initialConversations1822 } from '../../data/conversations1822';

const BLUE = '#229ED9';

function contactDetails(id: string, hint?: string) {
  const found = initialConversations1822.find(
    (item) => item.id === id
  );

  const data = (found ?? {}) as unknown as Record<
    string,
    unknown
  >;

  const option = [
    hint,
    data.name,
    data.title,
    data.displayName,
  ].find(
    (value) =>
      typeof value === 'string' &&
      value.trim()
  );

  const name =
    typeof option === 'string'
      ? option
      : 'Telegram Contact';

  const username =
    typeof data.username === 'string' &&
    data.username.trim()
      ? data.username
      : `@demo_${
          id
            .replace(/[^a-z0-9_]/gi, '')
            .toLowerCase() || 'contact'
        }`;

  return {
    name,
    username: username.startsWith('@')
      ? username
      : `@${username}`,
    color:
      typeof data.avatarColor === 'string'
        ? data.avatarColor
        : '#62A8DB',
    status:
      typeof data.status === 'string'
        ? data.status
        : 'last seen recently',
    phone:
      typeof data.phone === 'string'
        ? data.phone
        : 'Not available in this demo',
  };
}

export default function PersonProfile1822() {
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
  }>();

  const id =
    typeof params.id === 'string'
      ? params.id
      : '';

  const hint =
    typeof params.name === 'string'
      ? params.name
      : undefined;

  const contact = useMemo(
    () => contactDetails(id, hint),
    [id, hint]
  );

  const [notifications, setNotifications] =
    useState(true);

  const [ready, setReady] = useState(false);

  const key =
    `@telegram_1822_contact_notifications_${id}`;

  useEffect(() => {
    let mounted = true;

    setReady(false);

    AsyncStorage.getItem(key)
      .then((value) => {
        if (mounted) {
          setNotifications(value !== 'off');
          setReady(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setReady(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, [key]);

  function changeNotifications(next: boolean) {
    setNotifications(next);

    AsyncStorage.setItem(
      key,
      next ? 'on' : 'off'
    ).catch(() => {
      Alert.alert(
        'Error',
        'Could not save this preference.'
      );
    });
  }

 function openMedia(kind: string) {
  router.push({
    pathname: '/shared-content/[id]',
    params: {
      id,
      name: contact.name,
      tab: kind.toLowerCase(),
    },
  });
}

  const initials = contact.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top', 'bottom']}
    >
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.topButton}
          accessibilityLabel="Back"
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color="#263947"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Profile
        </Text>

        <Pressable
          onPress={() => router.back()}
          style={styles.topButton}
          accessibilityLabel="Chat"
        >
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={23}
            color={BLUE}
          />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={
          styles.scrollContent
        }
      >
        <View style={styles.personPanel}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: contact.color,
              },
            ]}
          >
            <Text style={styles.avatarText}>
              {initials || 'U'}
            </Text>
          </View>

          <Text style={styles.name}>
            {contact.name}
          </Text>

          <Text style={styles.status}>
            {contact.status}
          </Text>

          <Pressable
            style={styles.messageButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="chatbubble-outline"
              size={19}
              color="#FFFFFF"
            />

            <Text
              style={styles.messageButtonText}
            >
              Message
            </Text>
          </Pressable>
        </View>

        <Text style={styles.sectionLabel}>
          INFO
        </Text>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Ionicons
              name="at-outline"
              size={22}
              color={BLUE}
            />

            <View style={styles.rowContent}>
              <Text style={styles.primaryText}>
                {contact.username}
              </Text>

              <Text
                style={styles.secondaryText}
              >
                Username · demo
              </Text>
            </View>
          </View>

          <View style={styles.line} />

          <View style={styles.infoRow}>
            <Ionicons
              name="call-outline"
              size={22}
              color={BLUE}
            />

            <View style={styles.rowContent}>
              <Text style={styles.primaryText}>
                {contact.phone}
              </Text>

              <Text
                style={styles.secondaryText}
              >
                Phone
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>
          NOTIFICATIONS
        </Text>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Ionicons
              name="notifications-outline"
              size={22}
              color={BLUE}
            />

            <View style={styles.rowContent}>
              <Text style={styles.primaryText}>
                Notifications
              </Text>

              <Text
                style={styles.secondaryText}
              >
                {notifications ? 'On' : 'Off'} for
                this demo contact
              </Text>
            </View>

            <Switch
              value={notifications}
              onValueChange={
                changeNotifications
              }
              disabled={!ready}
              trackColor={{
                false: '#CAD6DE',
                true: '#A9DEF6',
              }}
              thumbColor={
                notifications
                  ? BLUE
                  : '#F5F5F5'
              }
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>
          SHARED CONTENT
        </Text>

        <View style={styles.card}>
          {(
            [
              {
                icon: 'images-outline',
                title: 'Media',
                count: 'Photos & videos',
              },
              {
                icon: 'document-outline',
                title: 'Files',
                count: 'Documents',
              },
              {
                icon: 'link-outline',
                title: 'Links',
                count: 'Shared links',
              },
            ] as const
          ).map((item, i) => (
            <View key={item.title}>
              {i !== 0 && (
                <View style={styles.line} />
              )}

              <Pressable
                style={styles.infoRow}
                onPress={() =>
                  openMedia(item.title)
                }
              >
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={BLUE}
                />

                <View
                  style={styles.rowContent}
                >
                  <Text
                    style={styles.primaryText}
                  >
                    {item.title}
                  </Text>

                  <Text
                    style={
                      styles.secondaryText
                    }
                  >
                    {item.count}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={19}
                  color="#9BB0BE"
                />
              </Pressable>
            </View>
          ))}
        </View>

        <Text style={styles.footerNote}>
          Telegram-inspired UI clone · Sample data only
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F1F5F8',
  },

  header: {
    height: 58,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 9,
    elevation: 2,
  },

  topButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#263E4E',
  },

  scrollContent: {
    paddingBottom: 36,
  },

  personPanel: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingTop: 23,
    paddingBottom: 26,
    marginBottom: 11,
  },

  avatar: {
    width: 94,
    height: 94,
    borderRadius: 47,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
  },

  name: {
    marginTop: 14,
    fontSize: 24,
    fontWeight: '700',
    color: '#263E4E',
  },

  status: {
    marginTop: 5,
    color: '#7E9BAB',
    fontSize: 14,
  },

  messageButton: {
    marginTop: 19,
    backgroundColor: BLUE,
    borderRadius: 22,
    height: 42,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  messageButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },

  sectionLabel: {
    fontWeight: '700',
    fontSize: 12,
    color: '#7F96A5',
    marginHorizontal: 21,
    marginTop: 19,
    marginBottom: 9,
    letterSpacing: 0.6,
  },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 13,
    borderRadius: 16,
    overflow: 'hidden',
  },

  infoRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
    gap: 16,
    paddingVertical: 12,
  },

  rowContent: {
    flex: 1,
  },

  primaryText: {
    color: '#273D4C',
    fontSize: 15,
    fontWeight: '600',
  },

  secondaryText: {
    marginTop: 5,
    color: '#8CA0AD',
    fontSize: 12,
  },

  line: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E6ECF0',
    marginLeft: 53,
  },

  footerNote: {
    textAlign: 'center',
    color: '#9BABBA',
    fontSize: 11,
    marginTop: 24,
  },
});
