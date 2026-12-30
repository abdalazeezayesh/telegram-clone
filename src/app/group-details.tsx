
import { useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import {
    Alert,
    KeyboardAvoidingView,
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

import { contacts1822 } from '../data/contacts1822';
import { createGroup1822 } from '../data/groups1822';

const BLUE = '#229ED9';

export default function GroupDetailsScreen() {

  // Receive selected member IDs from Screen 14.
  const params = useLocalSearchParams<{
    members?: string;
  }>();

  const [groupName, setGroupName] = useState('');
  const [creating, setCreating] = useState(false);

  // Find the selected contacts.
  const members = useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(
        params.members ?? '[]'
      );

      if (!Array.isArray(parsed)) return [];

      const validIds = new Set(
        parsed.filter(
          (id): id is string => typeof id === 'string'
        )
      );

      return contacts1822.filter((contact) =>
        validIds.has(contact.id)
      );
    } catch {
      return [];
    }
  }, [params.members]);

  // Create the new group.
  async function createGroup() {
    if (creating) return;

    const name = groupName.trim();

    if (!name || members.length === 0) {
      Alert.alert(
        'Missing information',
        'Enter a group name and select at least one member.'
      );
      return;
    }

    setCreating(true);

    try {
      await createGroup1822(
        name,
        members.map((member) => member.id)
      );

      router.replace('/inbox');

    } catch (error) {
      console.warn('Group creation failed:', error);

      Alert.alert(
        'Could not create group',
        'Please try again.'
      );

      setCreating(false);
    }
  }

  const canCreate =
    !creating &&
    groupName.trim().length > 0 &&
    members.length > 0;

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#263744"
          />
        </Pressable>

        <View>
          <Text style={styles.headerTitle}>
            New Group
          </Text>

          <Text style={styles.headerSubtitle}>
            Group details
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Group Avatar */}
          <View style={styles.hero}>
            <View style={styles.groupAvatar}>
              <Ionicons
                name="people"
                size={36}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.heroText}>
              Choose a name for your group
            </Text>
          </View>

          {/* Group Name */}
          <View style={styles.formBlock}>
            <Text style={styles.fieldLabel}>
              GROUP NAME
            </Text>

            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="e.g. Study Friends"
              placeholderTextColor="#9AACB8"
              style={styles.nameInput}
              maxLength={60}
              returnKeyType="done"
              autoCapitalize="sentences"
              accessibilityLabel="Group name"
            />

            <Text style={styles.counter}>
              {groupName.length}/60
            </Text>
          </View>

          {/* Selected Members Header */}
          <View style={styles.membersHeader}>
            <Text style={styles.fieldLabel}>
              SELECTED MEMBERS
            </Text>

            <Text style={styles.membersCount}>
              {members.length} selected
            </Text>
          </View>

          {/* Selected Members List */}
          {members.map((contact) => (
            <View
              key={contact.id}
              style={styles.memberRow}
            >
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor:
                      contact.avatarColor,
                  },
                ]}
              >
                <Text style={styles.initials}>
                  {contact.initials}
                </Text>
              </View>

              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>
                  {contact.name}
                </Text>

                <Text
                  style={[
                    styles.lastSeen,
                    contact.isOnline &&
                      styles.onlineText,
                  ]}
                >
                  {contact.lastSeen}
                </Text>
              </View>

              <Ionicons
                name="checkmark-circle"
                size={22}
                color={BLUE}
              />
            </View>
          ))}

          {/* No Members */}
          {members.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                No members selected.
                Go back to choose contacts.
              </Text>
            </View>
          )}

          <Text style={styles.localNote}>
            Demo group: stored on this device,
            not on Telegram servers.
          </Text>
        </ScrollView>

        {/* Create Button */}
        <View style={styles.bottomBar}>
          <Pressable
            onPress={createGroup}
            disabled={!canCreate}
            accessibilityRole="button"
            accessibilityState={{
              disabled: !canCreate,
            }}
            style={[
              styles.createButton,
              !canCreate && styles.disabledButton,
            ]}
          >
            <Text style={styles.createText}>
              {creating
                ? 'Creating...'
                : 'Create Group'}
            </Text>

            <Ionicons
              name="checkmark"
              size={22}
              color="#FFFFFF"
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  flex: {
    flex: 1,
  },

  header: {
    height: 67,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F3F5',
  },

  backButton: {
    width: 53,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    color: '#263744',
    fontSize: 20,
    fontWeight: '700',
  },

  headerSubtitle: {
    color: '#8899A4',
    fontSize: 12,
    marginTop: 3,
  },

  content: {
    paddingBottom: 35,
  },

  hero: {
    alignItems: 'center',
    paddingTop: 27,
    paddingBottom: 25,
  },

  groupAvatar: {
    width: 84,
    height: 84,
    backgroundColor: BLUE,
    borderRadius: 43,
    justifyContent: 'center',
    alignItems: 'center',
  },

  heroText: {
    fontSize: 16,
    marginTop: 13,
    color: '#526876',
    fontWeight: '500',
  },

  formBlock: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },

  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7895A5',
    letterSpacing: 0.6,
  },

  nameInput: {
    borderBottomWidth: 2,
    borderBottomColor: BLUE,
    fontSize: 18,
    marginTop: 13,
    paddingVertical: 11,
    color: '#263744',
  },

  counter: {
    textAlign: 'right',
    marginTop: 5,
    color: '#A2B0B9',
    fontSize: 11,
  },

  membersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#F9FBFC',
    paddingVertical: 15,
  },

  membersCount: {
    color: '#92A3AE',
    fontSize: 12,
  },

  memberRow: {
    height: 73,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F4F6',
  },

  avatar: {
    width: 47,
    height: 47,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  initials: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },

  memberInfo: {
    flex: 1,
  },

  memberName: {
    color: '#263744',
    fontWeight: '600',
    fontSize: 15,
  },

  lastSeen: {
    color: '#95A6B0',
    fontSize: 12,
    marginTop: 4,
  },

  onlineText: {
    color: BLUE,
  },

  emptyState: {
    padding: 25,
  },

  emptyText: {
    color: '#8B9FAB',
    textAlign: 'center',
  },

  localNote: {
    marginTop: 28,
    marginHorizontal: 22,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    color: '#9DABB4',
  },

  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: '#EEF2F5',
    padding: 15,
  },

  createButton: {
    backgroundColor: BLUE,
    height: 49,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
  },

  disabledButton: {
    backgroundColor: '#B8CCD7',
  },

  createText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
