
import { useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import {
  FlatList,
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
  contacts1822,
  type Contact1822,
} from '../data/contacts1822';

const BLUE = '#229ED9';

export default function GroupMemberPickerScreen() {
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Search and sort the contacts.
  const visibleContacts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return [...contacts1822]
      .filter((contact) =>
        contact.name.toLowerCase().includes(normalized)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [query]);

  // Get the details of selected contacts.
  const selectedContacts = useMemo(
    () =>
      selectedIds
        .map((id) =>
          contacts1822.find((contact) => contact.id === id)
        )
        .filter(
          (contact): contact is Contact1822 => Boolean(contact)
        ),
    [selectedIds]
  );

  // Select or unselect a contact.
  function toggleContact(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selected) => selected !== id)
        : [...current, id]
    );
  }

  // Continue to group details.
  function next() {
    if (selectedIds.length === 0) return;

    Keyboard.dismiss();

    router.push({
      pathname: '/group-details',
      params: {
        members: JSON.stringify(selectedIds),
      },
    });
  }

  function renderContact({ item }: { item: Contact1822 }) {
    const selected = selectedIds.includes(item.id);

    return (
      <Pressable
        onPress={() => toggleContact(item.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={`Select ${item.name}`}
        style={({ pressed }) => [
          styles.contactRow,
          pressed && styles.pressedRow,
        ]}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: item.avatarColor },
          ]}
        >
          <Text style={styles.initials}>
            {item.initials}
          </Text>

          {item.isOnline && (
            <View style={styles.onlineDot} />
          )}
        </View>

        <View style={styles.contactInfo}>
          <Text style={styles.contactName} numberOfLines={1}>
            {item.name}
          </Text>

          <Text
            style={[
              styles.contactStatus,
              item.isOnline && styles.onlineStatus,
            ]}
          >
            {item.lastSeen}
          </Text>
        </View>

        <View
          style={[
            styles.checkbox,
            selected && styles.checkboxActive,
          ]}
        >
          {selected && (
            <Ionicons
              name="checkmark"
              size={18}
              color="#FFFFFF"
            />
          )}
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

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.headerIcon}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#263744"
          />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>
            New Group
          </Text>

          <Text style={styles.subtitle}>
            {selectedIds.length} selected
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <Ionicons
          name="search-outline"
          size={21}
          color="#90A2AE"
        />

        <TextInput
          value={query}
          onChangeText={setQuery}
          style={styles.searchInput}
          placeholder="Search contacts"
          placeholderTextColor="#9FAEB8"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Search contacts"
        />

        {!!query && (
          <Pressable
            onPress={() => setQuery('')}
            accessibilityLabel="Clear search"
          >
            <Ionicons
              name="close-circle"
              size={21}
              color="#9FAEB8"
            />
          </Pressable>
        )}
      </View>

      {/* Selected Contacts */}
      {selectedContacts.length > 0 && (
        <View style={styles.selectionWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.chips}
          >
            {selectedContacts.map((person) => (
              <Pressable
                key={person.id}
                style={styles.chip}
                onPress={() => toggleContact(person.id)}
                accessibilityLabel={`Remove ${person.name} from selection`}
              >
                <View
                  style={[
                    styles.smallAvatar,
                    { backgroundColor: person.avatarColor },
                  ]}
                >
                  <Text style={styles.smallInitials}>
                    {person.initials}
                  </Text>
                </View>

                <Text
                  style={styles.chipName}
                  numberOfLines={1}
                >
                  {person.name.split(' ')[0]}
                </Text>

                <Ionicons
                  name="close"
                  size={15}
                  color="#708694"
                />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Contacts Heading */}
      <View style={styles.listHeading}>
        <Text style={styles.listHeadingText}>
          CONTACTS
        </Text>

        <Text style={styles.count}>
          {visibleContacts.length}
        </Text>
      </View>

      {/* Contact List */}
      <FlatList
        data={visibleContacts}
        keyExtractor={(item) => item.id}
        renderItem={renderContact}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => (
          <View style={styles.separator} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name="people-outline"
              size={45}
              color="#ABC7D5"
            />

            <Text style={styles.emptyTitle}>
              No contacts found
            </Text>

            <Text style={styles.emptyCaption}>
              Try another name.
            </Text>
          </View>
        }
      />

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <Text style={styles.bottomCount}>
          {selectedIds.length === 0
            ? 'Select at least one contact'
            : `${selectedIds.length} contact${
                selectedIds.length === 1 ? '' : 's'
              } selected`}
        </Text>

        <Pressable
          disabled={selectedIds.length === 0}
          accessibilityRole="button"
          accessibilityState={{
            disabled: selectedIds.length === 0,
          }}
          onPress={next}
          style={[
            styles.nextButton,
            selectedIds.length === 0 && styles.nextDisabled,
          ]}
        >
          <Text style={styles.nextText}>
            Next
          </Text>

          <Ionicons
            name="arrow-forward"
            size={19}
            color="#FFFFFF"
          />
        </Pressable>
      </View>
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
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EFF3F6',
  },

  headerIcon: {
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitleWrap: {
    marginLeft: 8,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#263744',
  },

  subtitle: {
    marginTop: 3,
    fontSize: 12,
    color: '#8699A6',
  },

  searchWrap: {
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#F3F7F9',
    borderRadius: 14,
    height: 47,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  searchInput: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 15,
    color: '#263744',
  },

  selectionWrap: {
    borderBottomWidth: 1,
    borderBottomColor: '#EDF1F4',
  },

  chips: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF7FC',
    paddingRight: 10,
    paddingLeft: 5,
    paddingVertical: 4,
    borderRadius: 25,
    gap: 6,
    maxWidth: 155,
  },

  smallAvatar: {
    width: 29,
    height: 29,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },

  smallInitials: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  chipName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#315063',
    flexShrink: 1,
  },

  listHeading: {
    height: 43,
    paddingHorizontal: 19,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FBFC',
  },

  listHeadingText: {
    fontSize: 12,
    color: '#8C9EAA',
    fontWeight: '700',
    letterSpacing: 0.6,
  },

  count: {
    fontSize: 12,
    color: '#96A5AF',
  },

  listContent: {
    paddingBottom: 15,
    flexGrow: 1,
  },

  contactRow: {
    minHeight: 75,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  pressedRow: {
    backgroundColor: '#F1F7FB',
  },

  avatar: {
    width: 49,
    height: 49,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initials: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  onlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 7,
    backgroundColor: '#35BD77',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  contactInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  contactName: {
    fontSize: 16,
    color: '#263744',
    fontWeight: '600',
  },

  contactStatus: {
    fontSize: 12,
    marginTop: 5,
    color: '#93A1AC',
  },

  onlineStatus: {
    color: BLUE,
  },

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#C7D1D8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkboxActive: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },

  separator: {
    height: 1,
    backgroundColor: '#F0F3F5',
    marginLeft: 77,
  },

  emptyState: {
    paddingTop: 75,
    alignItems: 'center',
    gap: 9,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#566B78',
  },

  emptyCaption: {
    fontSize: 13,
    color: '#98A8B2',
  },

  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: '#EDF2F5',
    paddingHorizontal: 17,
    paddingTop: 12,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  bottomCount: {
    fontSize: 12,
    color: '#8296A3',
    flexShrink: 1,
  },

  nextButton: {
    backgroundColor: BLUE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    height: 43,
    borderRadius: 23,
  },

  nextDisabled: {
    backgroundColor: '#B7CFDC',
  },

  nextText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
