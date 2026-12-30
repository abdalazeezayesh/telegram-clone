
import { useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import {
  Keyboard,
  Pressable,
  SectionList,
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

type SortMode = 'activity' | 'name';

type ContactSection = {
  title: string;
  data: Contact1822[];
};

export default function AddressBookScreen() {
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('name');

  const sections = useMemo<ContactSection[]>(() => {
    const keyword = search.trim().toLowerCase();

    const filteredContacts = contacts1822.filter(
      (contact) =>
        contact.name.toLowerCase().includes(keyword)
    );

    // Sort contacts alphabetically by default.
    if (sortMode === 'name') {
      const alphabetical = [...filteredContacts].sort(
        (a, b) => a.name.localeCompare(b.name)
      );

      const groups = new Map<string, Contact1822[]>();

      alphabetical.forEach((contact) => {
        const letter = contact.name.charAt(0).toUpperCase();

        const existing = groups.get(letter) ?? [];
        existing.push(contact);

        groups.set(letter, existing);
      });

      return Array.from(groups.entries()).map(
        ([title, data]) => ({
          title,
          data,
        })
      );
    }

    // Optional sorting by demo online activity.
    const activitySorted = [...filteredContacts].sort(
      (a, b) => a.activityOrder - b.activityOrder
    );

    return [
      {
        title: 'ONLINE',
        data: activitySorted.filter(
          (contact) => contact.isOnline
        ),
      },
      {
        title: 'RECENTLY ACTIVE',
        data: activitySorted.filter(
          (contact) => !contact.isOnline
        ),
      },
    ].filter((section) => section.data.length > 0);
  }, [search, sortMode]);

  const totalResults = sections.reduce(
    (total, section) => total + section.data.length,
    0
  );

  function openContact(contact: Contact1822) {
    Keyboard.dismiss();

    router.push({
      pathname: '/dialogue/[id]',
      params: {
        id: contact.id,
      },
    });
  }

  function renderContact(contact: Contact1822) {
    return (
      <Pressable
        onPress={() => openContact(contact)}
        style={({ pressed }) => [
          styles.contactRow,
          pressed && styles.contactPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Open chat with ${contact.name}`}
      >
        {/* Avatar */}
        <View style={styles.avatarWrapper}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: contact.avatarColor,
              },
            ]}
          >
            <Text style={styles.avatarInitials}>
              {contact.initials}
            </Text>
          </View>

          {contact.isOnline && (
            <View style={styles.onlineIndicator} />
          )}
        </View>

        {/* Contact Information */}
        <View style={styles.contactInfo}>
          <Text
            style={styles.contactName}
            numberOfLines={1}
          >
            {contact.name}
          </Text>

          <Text
            style={[
              styles.contactStatus,
              contact.isOnline && styles.onlineText,
            ]}
          >
            {contact.lastSeen}
          </Text>
        </View>

        {/* Open Conversation */}
        <Ionicons
          name="chatbubble-ellipses-outline"
          size={23}
          color="#9BABB6"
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
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#263744"
          />
        </Pressable>

        <View style={styles.headerTextArea}>
          <Text style={styles.headerTitle}>
            Contacts
          </Text>

          <Text style={styles.headerSubtitle}>
            {contacts1822.length} contacts
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons
            name="people-outline"
            size={25}
            color="#229ED9"
          />
        </View>
      </View>

      {/* Search Field */}
      <View style={styles.searchArea}>
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={22}
            color="#899CA8"
          />

          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search contacts"
            placeholderTextColor="#A0ADB7"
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
                size={21}
                color="#A0ADB7"
              />
            </Pressable>
          )}
        </View>
      </View>

      {/* Sort Options */}
      <View style={styles.sortBar}>
        <Text style={styles.sortLabel}>
          SORT BY
        </Text>

        <View style={styles.sortButtons}>
          <Pressable
            style={[
              styles.sortButton,
              sortMode === 'activity' && styles.activeSort,
            ]}
            onPress={() => setSortMode('activity')}
          >
            <Ionicons
              name="time-outline"
              size={16}
              color={
                sortMode === 'activity'
                  ? '#229ED9'
                  : '#8E9EA8'
              }
            />

            <Text
              style={[
                styles.sortButtonText,
                sortMode === 'activity' &&
                  styles.activeSortText,
              ]}
            >
              Last Seen
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.sortButton,
              sortMode === 'name' && styles.activeSort,
            ]}
            onPress={() => setSortMode('name')}
          >
            <Ionicons
              name="text-outline"
              size={16}
              color={
                sortMode === 'name'
                  ? '#229ED9'
                  : '#8E9EA8'
              }
            />

            <Text
              style={[
                styles.sortButtonText,
                sortMode === 'name' &&
                  styles.activeSortText,
              ]}
            >
              Name
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Results Count */}
      {search.trim().length > 0 && (
        <View style={styles.resultsBar}>
          <Text style={styles.resultsText}>
            {totalResults} contact
            {totalResults === 1 ? '' : 's'} found
          </Text>
        </View>
      )}

      {/* Contacts */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {section.title}
            </Text>
          </View>
        )}
        renderItem={({ item }) => renderContact(item)}
        ItemSeparatorComponent={() => (
          <View style={styles.separator} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="people-outline"
                size={53}
                color="#A8C7D8"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No contacts found
            </Text>

            <Text style={styles.emptyDescription}>
              Try searching with a different name.
            </Text>

            <Pressable
              style={styles.resetButton}
              onPress={() => setSearch('')}
            >
              <Text style={styles.resetButtonText}>
                Clear Search
              </Text>
            </Pressable>
          </View>
        }
        ListFooterComponent={
          totalResults > 0 ? (
            <View style={styles.footer}>
              <Ionicons
                name="lock-closed-outline"
                size={14}
                color="#A5B1BB"
              />

              <Text style={styles.footerText}>
                Demo contacts stored locally
              </Text>
            </View>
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
    paddingHorizontal: 13,
  },

  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTextArea: {
    flex: 1,
    paddingLeft: 11,
  },

  headerTitle: {
    color: '#263744',
    fontSize: 21,
    fontWeight: '700',
  },

  headerSubtitle: {
    color: '#98A7B2',
    fontSize: 12,
    marginTop: 3,
  },

  headerIcon: {
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchArea: {
    paddingHorizontal: 19,
    paddingTop: 8,
    paddingBottom: 16,
  },

  searchBox: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    gap: 12,
    borderRadius: 14,
    backgroundColor: '#F0F5F8',
  },

  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: '#263744',
  },

  sortBar: {
    minHeight: 55,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 19,
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#ECF0F3',
  },

  sortLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#91A1AC',
    letterSpacing: 1,
  },

  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },

  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderRadius: 10,
  },

  activeSort: {
    backgroundColor: '#EAF7FC',
  },

  sortButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E9EA8',
  },

  activeSortText: {
    color: '#229ED9',
  },

  resultsBar: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },

  resultsText: {
    color: '#8DA0AD',
    fontSize: 12,
  },

  listContent: {
    flexGrow: 1,
    paddingBottom: 25,
  },

  sectionHeader: {
    height: 39,
    backgroundColor: '#F5F8FA',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#648496',
    letterSpacing: 0.5,
  },

  contactRow: {
    minHeight: 78,
    paddingHorizontal: 19,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
  },

  contactPressed: {
    backgroundColor: '#EFF8FC',
  },

  avatarWrapper: {
    width: 55,
    height: 55,
    position: 'relative',
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },

  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 1,
    height: 15,
    width: 15,
    borderRadius: 8,
    backgroundColor: '#4CAF50',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },

  contactInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: 6,
  },

  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#263744',
  },

  contactStatus: {
    fontSize: 13,
    color: '#92A1AC',
  },

  onlineText: {
    color: '#229ED9',
    fontWeight: '500',
  },

  separator: {
    height: 0.5,
    backgroundColor: '#EDF1F3',
    marginLeft: 88,
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    marginTop: 65,
  },

  emptyIcon: {
    width: 115,
    height: 115,
    borderRadius: 58,
    backgroundColor: '#F1F8FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#344B5A',
    marginTop: 22,
  },

  emptyDescription: {
    fontSize: 14,
    color: '#98A8B2',
    textAlign: 'center',
    marginTop: 11,
  },

  resetButton: {
    marginTop: 25,
    backgroundColor: '#229ED9',
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 13,
  },

  resetButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 27,
  },

  footerText: {
    color: '#A5B1BB',
    fontSize: 12,
  },
});
