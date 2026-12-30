
import { useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import {
  FlatList,
  Keyboard,
  Pressable,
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
} from '../data/contacts1822';

export default function ComposeScreen() {
  const [search, setSearch] = useState('');

  const filteredContacts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return contacts1822
      .filter((contact) =>
        contact.name.toLowerCase().includes(keyword)
      )
      .sort((a, b) => {
        if (a.isOnline !== b.isOnline) {
          return Number(b.isOnline) - Number(a.isOnline);
        }

        return a.name.localeCompare(b.name);
      });
  }, [search]);

  function openChat(contact: Contact1822) {
    Keyboard.dismiss();

    router.push({
      pathname: '/dialogue/[id]',
      params: { id: contact.id },
    });
  }

  function openNewGroup() {
    Keyboard.dismiss();
    router.push('/group-member-picker');
  }

  function openNewChannel() {
    Keyboard.dismiss();
    router.push('/channel-draft');
  }

  function renderContact(contact: Contact1822) {
    return (
      <Pressable
        onPress={() => openChat(contact)}
        style={({ pressed }) => [
          styles.contactRow,
          pressed && styles.pressedRow,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Message ${contact.name}`}
      >
        <View style={styles.avatarContainer}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: contact.avatarColor },
            ]}
          >
            <Text style={styles.avatarText}>
              {contact.initials}
            </Text>
          </View>

          {contact.isOnline && (
            <View style={styles.onlineIndicator} />
          )}
        </View>

        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>
            {contact.name}
          </Text>

          <Text
            style={[
              styles.contactStatus,
              contact.isOnline && styles.onlineStatus,
            ]}
          >
            {contact.lastSeen}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={19}
          color="#AEBBC5"
        />
      </Pressable>
    );
  }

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

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>
            New Message
          </Text>

          <Text style={styles.headerSubtitle}>
            Choose a contact
          </Text>
        </View>

        <Ionicons
          name="create-outline"
          size={24}
          color="#229ED9"
        />
      </View>

      {/* Search */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={21}
            color="#879BA8"
          />

          <TextInput
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            placeholder="Search contacts"
            placeholderTextColor="#9EACB6"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            selectionColor="#229ED9"
          />

          {search.length > 0 && (
            <Pressable
              onPress={() => setSearch('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons
                name="close-circle"
                size={20}
                color="#9EACB6"
              />
            </Pressable>
          )}
        </View>
      </View>

      {/* Create New Group / Channel */}
      <View style={styles.quickActions}>
        <Pressable
          style={({ pressed }) => [
            styles.actionRow,
            pressed && styles.pressedRow,
          ]}
          onPress={openNewGroup}
        >
          <View style={styles.groupIcon}>
            <Ionicons
              name="people"
              size={24}
              color="#FFFFFF"
            />
          </View>

          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>
              New Group
            </Text>

            <Text style={styles.actionSubtitle}>
              Start a group conversation
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={19}
            color="#B2BFC8"
          />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionRow,
            pressed && styles.pressedRow,
          ]}
          onPress={openNewChannel}
        >
          <View style={styles.channelIcon}>
            <Ionicons
              name="megaphone"
              size={24}
              color="#FFFFFF"
            />
          </View>

          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>
              New Channel
            </Text>

            <Text style={styles.actionSubtitle}>
              Broadcast messages to subscribers
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={19}
            color="#B2BFC8"
          />
        </Pressable>
      </View>

      {/* Contact Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          CONTACTS
        </Text>

        <Text style={styles.contactCount}>
          {filteredContacts.length}
        </Text>
      </View>

      {/* Contacts List */}
      <FlatList
        data={filteredContacts}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => renderContact(item)}
        ItemSeparatorComponent={() => (
          <View style={styles.separator} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="search-outline"
                size={40}
                color="#9EC4D9"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No contacts found
            </Text>

            <Text style={styles.emptyDescription}>
              Try another name to find a contact.
            </Text>

            <Pressable
              style={styles.clearButton}
              onPress={() => setSearch('')}
            >
              <Text style={styles.clearButtonText}>
                Clear Search
              </Text>
            </Pressable>
          </View>
        }
        ListFooterComponent={
          filteredContacts.length > 0 ? (
            <Text style={styles.footerText}>
              Select a contact to start messaging
            </Text>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    height: 67,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F3F5',
  },

  backButton: {
    width: 43,
    height: 43,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  headerInfo: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: '#263744',
  },

  headerSubtitle: {
    fontSize: 12,
    color: '#91A0AC',
    marginTop: 3,
  },

  searchWrapper: {
    paddingHorizontal: 19,
    paddingVertical: 17,
  },

  searchBox: {
    height: 49,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F5F8',
    borderRadius: 14,
    paddingHorizontal: 14,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: '#263744',
  },

  quickActions: {
    paddingBottom: 12,
  },

  actionRow: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 15,
  },

  pressedRow: {
    backgroundColor: '#F0F7FA',
  },

  groupIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#229ED9',
    justifyContent: 'center',
    alignItems: 'center',
  },

  channelIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#45A8A5',
    justifyContent: 'center',
    alignItems: 'center',
  },

  actionContent: {
    flex: 1,
    gap: 5,
  },

  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#263744',
  },

  actionSubtitle: {
    fontSize: 12,
    color: '#91A0AC',
  },

  sectionHeader: {
    height: 41,
    paddingHorizontal: 20,
    backgroundColor: '#F5F8FA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: '#678798',
  },

  contactCount: {
    fontSize: 12,
    color: '#98A8B3',
    fontWeight: '600',
  },

  listContent: {
    flexGrow: 1,
    paddingBottom: 25,
  },

  contactRow: {
    minHeight: 78,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
  },

  avatarContainer: {
    width: 54,
    height: 54,
  },

  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  onlineIndicator: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 15,
    height: 15,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },

  contactInfo: {
    flex: 1,
    gap: 6,
  },

  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#263744',
  },

  contactStatus: {
    fontSize: 13,
    color: '#91A1AC',
  },

  onlineStatus: {
    color: '#229ED9',
    fontWeight: '500',
  },

  separator: {
    height: 1,
    backgroundColor: '#F0F2F4',
    marginLeft: 88,
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    minHeight: 260,
  },

  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#ECF7FC',
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyTitle: {
    marginTop: 19,
    fontSize: 18,
    fontWeight: '700',
    color: '#344B5A',
  },

  emptyDescription: {
    marginTop: 9,
    fontSize: 13,
    color: '#95A5B0',
    textAlign: 'center',
  },

  clearButton: {
    marginTop: 20,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 11,
    backgroundColor: '#229ED9',
  },

  clearButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  footerText: {
    marginTop: 23,
    fontSize: 12,
    color: '#A2B0BA',
    textAlign: 'center',
  },
});
