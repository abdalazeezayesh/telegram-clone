
import { Ionicons } from '@expo/vector-icons';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { router } from 'expo-router';

import {
    Alert,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

const BLUE = '#229ED9';

const SESSION_KEY = '@telegram_1822_logged_in';

type SettingRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress: () => void;
  last?: boolean;
};

function SettingRow({
  icon,
  title,
  subtitle,
  onPress,
  last = false,
}: SettingRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.settingRow,
        pressed && styles.pressedRow,
        !last && styles.rowDivider,
      ]}
    >
      <View style={styles.rowIcon}>
        <Ionicons
          name={icon}
          size={22}
          color={BLUE}
        />
      </View>

      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>
          {title}
        </Text>

        {!!subtitle && (
          <Text style={styles.rowSubtitle}>
            {subtitle}
          </Text>
        )}
      </View>

      <Ionicons
        name="chevron-forward"
        size={18}
        color="#A1B3BE"
      />
    </Pressable>
  );
}

export default function SettingsScreen() {
  function aboutApp() {
    Alert.alert(
      'Telegram Demo · 1822',
      'A student project built with React Native and Expo. This local prototype is not connected to Telegram servers.'
    );
  }

  function notificationInfo() {
    Alert.alert(
      'Notifications',
      'To mute a channel, open Channel Info. To mute a conversation, long-press it in Inbox. These are local demo settings, not real push notifications.'
    );
  }

  // Open Screen 20.
  function appearanceInfo() {
    router.push('/chat-appearance');
  }

  function confirmLogout() {
    Alert.alert(
      'Log out?',
      'End the current demo session?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await AsyncStorage.removeItem(
                  SESSION_KEY
                );

                router.replace('/');
              } catch {
                Alert.alert(
                  'Error',
                  'Could not log out. Please try again.'
                );
              }
            })();
          },
        },
      ]
    );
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
          accessibilityRole="button"
          accessibilityLabel="Back to Inbox"
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#263744"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Settings
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Profile */}
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Ionicons
              name="paper-plane"
              size={38}
              color="#FFFFFF"
            />
          </View>

          <Text style={styles.profileName}>
            Telegram Demo
          </Text>

          <Text style={styles.profileCaption}>
            Student Project 1822
          </Text>
        </View>

        {/* Account */}
        <Text style={styles.sectionTitle}>
          ACCOUNT
        </Text>

        <View style={styles.sectionCard}>
          <View
            style={[
              styles.infoRow,
              styles.rowDivider,
            ]}
          >
            <Ionicons
              name="at-outline"
              size={21}
              color={BLUE}
            />

            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>
                Username
              </Text>

              <Text style={styles.rowSubtitle}>
                @telegram1822_demo (sample)
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="call-outline"
              size={21}
              color={BLUE}
            />

            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>
                Phone number
              </Text>

              <Text style={styles.rowSubtitle}>
                Demo login · not stored in profile
              </Text>
            </View>
          </View>
        </View>

        {/* Preferences */}
        <Text style={styles.sectionTitle}>
          PREFERENCES
        </Text>

        <View style={styles.sectionCard}>
          <SettingRow
            icon="color-palette-outline"
            title="Chat Appearance"
            subtitle="Theme, colors and text size"
            onPress={appearanceInfo}
          />

          <SettingRow
            icon="notifications-outline"
            title="Notifications"
            subtitle="Manage local chat and channel mute settings"
            onPress={notificationInfo}
            last
          />
        </View>

        {/* Your Chats */}
        <Text style={styles.sectionTitle}>
          YOUR CHATS
        </Text>

        <View style={styles.sectionCard}>
          <SettingRow
            icon="chatbubbles-outline"
            title="All Chats"
            onPress={() => router.push('/inbox')}
          />

          <SettingRow
            icon="people-outline"
            title="Contacts"
            onPress={() =>
              router.push('/address-book')
            }
            last
          />
        </View>

        {/* More */}
        <Text style={styles.sectionTitle}>
          MORE
        </Text>

        <View style={styles.sectionCard}>
          <SettingRow
            icon="information-circle-outline"
            title="About this App"
            subtitle="Educational Telegram-inspired prototype"
            onPress={aboutApp}
            last
          />
        </View>

        {/* Logout */}
        <Pressable
          style={styles.logoutButton}
          onPress={confirmLogout}
          accessibilityRole="button"
        >
          <Ionicons
            name="log-out-outline"
            size={22}
            color="#D44F54"
          />

          <Text style={styles.logoutText}>
            Log Out
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          Local demo only · Not affiliated with Telegram
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F8FA',
  },

  header: {
    height: 66,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E7EDF1',
  },

  backButton: {
    width: 49,
    height: 49,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    color: '#263744',
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 6,
  },

  content: {
    paddingBottom: 32,
  },

  profile: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingTop: 27,
    paddingBottom: 23,
  },

  avatar: {
    width: 89,
    height: 89,
    borderRadius: 45,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileName: {
    marginTop: 13,
    fontSize: 21,
    fontWeight: '700',
    color: '#293F4D',
  },

  profileCaption: {
    marginTop: 5,
    fontSize: 13,
    color: '#8C9FAA',
  },

  sectionTitle: {
    marginTop: 20,
    marginBottom: 8,
    marginHorizontal: 19,
    color: '#7691A0',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
  },

  sectionCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
  },

  settingRow: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 11,
  },

  infoRow: {
    minHeight: 67,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    paddingVertical: 12,
  },

  pressedRow: {
    opacity: 0.7,
  },

  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#ECF1F3',
  },

  rowIcon: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  rowText: {
    flex: 1,
    gap: 5,
  },

  rowTitle: {
    color: '#2F4554',
    fontSize: 15,
    fontWeight: '600',
  },

  rowSubtitle: {
    color: '#94A3AD',
    fontSize: 12,
    lineHeight: 18,
  },

  logoutButton: {
    marginTop: 23,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingHorizontal: 21,
    minHeight: 59,
  },

  logoutText: {
    color: '#D44F54',
    fontSize: 16,
    fontWeight: '600',
  },

  footer: {
    textAlign: 'center',
    marginTop: 22,
    fontSize: 11,
    color: '#A1ADB6',
  },
});
