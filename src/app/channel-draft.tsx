
import { useCallback, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';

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

import {
  createChannel1822,
  loadCreatedChannels1822,
  type CreatedChannel1822,
} from '../data/channels1822';

const BLUE = '#229ED9';
const TEAL = '#45A8A5';

export default function ChannelDraftScreen() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [isPublic, setIsPublic] = useState(true);
  const [creating, setCreating] = useState(false);

  const [channels, setChannels] = useState<
    CreatedChannel1822[]
  >([]);

  const [createdName, setCreatedName] = useState('');

  // Reload saved channels when this screen opens.
  useFocusEffect(
    useCallback(() => {
      let active = true;

      loadCreatedChannels1822()
        .then((saved) => {
          if (active) setChannels(saved);
        })
        .catch((error) => {
          console.warn(
            'Could not load channels:',
            error
          );
        });

      return () => {
        active = false;
      };
    }, [])
  );

  const canCreate =
    name.trim().length > 0 && !creating;

  async function handleCreate() {
    if (!canCreate) return;

    setCreating(true);

    try {
      const created = await createChannel1822(
        name,
        description,
        isPublic
      );

      setChannels((current) => [
        created,
        ...current,
      ]);

      setCreatedName(created.name);
      setName('');
      setDescription('');
      setIsPublic(true);

    } catch (error) {
      console.warn(
        'Channel creation failed:',
        error
      );

      Alert.alert(
        'Could not create channel',
        'Please try again.'
      );

    } finally {
      setCreating(false);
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
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.back}
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color="#263744"
          />
        </Pressable>

        <View>
          <Text style={styles.headerTitle}>
            New Channel
          </Text>

          <Text style={styles.headerCaption}>
            Create a broadcast channel
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.body}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Channel Avatar */}
          <View style={styles.hero}>
            <View style={styles.avatar}>
              <Ionicons
                name="megaphone"
                size={43}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.heroTitle}>
              Your new channel
            </Text>

            <Text style={styles.heroCaption}>
              Share news, ideas and updates
              with your audience.
            </Text>
          </View>

          {/* Channel Name */}
          <Text style={styles.label}>
            CHANNEL NAME *
          </Text>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. React Native Updates"
            placeholderTextColor="#9CACB8"
            style={styles.input}
            maxLength={60}
            autoCapitalize="sentences"
            returnKeyType="next"
            accessibilityLabel="Channel name"
          />

          <Text style={styles.counter}>
            {name.length}/60
          </Text>

          {/* Description */}
          <Text
            style={[
              styles.label,
              styles.spaced,
            ]}
          >
            DESCRIPTION (OPTIONAL)
          </Text>

          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="What is your channel about?"
            placeholderTextColor="#9CACB8"
            style={[
              styles.input,
              styles.multiline,
            ]}
            maxLength={250}
            multiline
            textAlignVertical="top"
            accessibilityLabel="Channel description"
          />

          <Text style={styles.counter}>
            {description.length}/250
          </Text>

          {/* Channel Type */}
          <Text
            style={[
              styles.label,
              styles.spaced,
            ]}
          >
            CHANNEL TYPE
          </Text>

          <View style={styles.typeOptions}>
            {/* Public */}
            <Pressable
              onPress={() => setIsPublic(true)}
              style={[
                styles.typeOption,
                isPublic && styles.typeSelected,
              ]}
              accessibilityRole="radio"
              accessibilityState={{
                checked: isPublic,
              }}
            >
              <Ionicons
                name="globe-outline"
                size={20}
                color={
                  isPublic
                    ? BLUE
                    : '#8196A3'
                }
              />

              <Text
                style={[
                  styles.typeText,
                  isPublic &&
                    styles.typeTextSelected,
                ]}
              >
                Public
              </Text>

              <Ionicons
                name={
                  isPublic
                    ? 'radio-button-on'
                    : 'radio-button-off'
                }
                size={20}
                color={
                  isPublic
                    ? BLUE
                    : '#B7C3CB'
                }
              />
            </Pressable>

            {/* Private */}
            <Pressable
              onPress={() => setIsPublic(false)}
              style={[
                styles.typeOption,
                !isPublic && styles.typeSelected,
              ]}
              accessibilityRole="radio"
              accessibilityState={{
                checked: !isPublic,
              }}
            >
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={
                  !isPublic
                    ? BLUE
                    : '#8196A3'
                }
              />

              <Text
                style={[
                  styles.typeText,
                  !isPublic &&
                    styles.typeTextSelected,
                ]}
              >
                Private
              </Text>

              <Ionicons
                name={
                  !isPublic
                    ? 'radio-button-on'
                    : 'radio-button-off'
                }
                size={20}
                color={
                  !isPublic
                    ? BLUE
                    : '#B7C3CB'
                }
              />
            </Pressable>
          </View>

          <Text style={styles.note}>
            Demo only: public channels do not
            get real Telegram links.
          </Text>

          {/* Success Message */}
          {createdName.length > 0 && (
            <View style={styles.success}>
              <Ionicons
                name="checkmark-circle"
                size={25}
                color="#238A64"
              />

              <View style={styles.successCopy}>
                <Text style={styles.successTitle}>
                  Channel created!
                </Text>

                <Text
                  style={styles.successDescription}
                >
                  {createdName} was saved
                  on this device.
                </Text>
              </View>
            </View>
          )}

          {/* Saved Channels */}
          {channels.length > 0 && (
            <View style={styles.savedSection}>
              <Text style={styles.label}>
                YOUR SAVED CHANNELS ({channels.length})
              </Text>

              {channels.map((channel) => (
                <View
                  key={channel.id}
                  style={styles.savedRow}
                >
                  <View style={styles.smallAvatar}>
                    <Ionicons
                      name="megaphone-outline"
                      size={20}
                      color={TEAL}
                    />
                  </View>

                  <View style={styles.savedText}>
                    <Text
                      style={styles.savedName}
                      numberOfLines={1}
                    >
                      {channel.name}
                    </Text>

                    <Text
                      style={styles.savedDetail}
                      numberOfLines={1}
                    >
                      {channel.description ||
                        'No description'}
                      {' · '}
                      {channel.isPublic
                        ? 'Public'
                        : 'Private'}
                    </Text>
                  </View>

                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={TEAL}
                  />
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Create Button */}
        <View style={styles.footer}>
          <Pressable
            onPress={() => void handleCreate()}
            disabled={!canCreate}
            accessibilityRole="button"
            accessibilityState={{
              disabled: !canCreate,
            }}
            style={[
              styles.button,
              !canCreate &&
                styles.buttonDisabled,
            ]}
          >
            <Text style={styles.buttonText}>
              {creating
                ? 'Creating...'
                : 'Create Channel'}
            </Text>

            <Ionicons
              name="checkmark"
              size={21}
              color="#FFFFFF"
            />
          </Pressable>

          {createdName.length > 0 && (
            <Pressable
              onPress={() =>
                router.replace('/inbox')
              }
              style={styles.doneButton}
            >
              <Text style={styles.doneText}>
                Done — Back to Chats
              </Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  body: {
    flex: 1,
  },

  header: {
    height: 67,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F5',
  },

  back: {
    width: 52,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#263744',
  },

  headerCaption: {
    marginTop: 4,
    fontSize: 12,
    color: '#8799A7',
  },

  content: {
    paddingHorizontal: 19,
    paddingBottom: 30,
  },

  hero: {
    alignItems: 'center',
    paddingTop: 27,
    paddingBottom: 28,
  },

  avatar: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: TEAL,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroTitle: {
    marginTop: 15,
    fontSize: 20,
    fontWeight: '700',
    color: '#2D4453',
  },

  heroCaption: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
    color: '#8A9BA6',
  },

  label: {
    color: '#698899',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },

  input: {
    borderWidth: 1,
    borderColor: '#DFE8EC',
    borderRadius: 12,
    marginTop: 9,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#263744',
    backgroundColor: '#FAFCFD',
  },

  multiline: {
    height: 98,
    fontSize: 15,
  },

  counter: {
    textAlign: 'right',
    color: '#A3B0BA',
    marginTop: 5,
    fontSize: 11,
  },

  spaced: {
    marginTop: 20,
  },

  typeOptions: {
    gap: 9,
    marginTop: 11,
  },

  typeOption: {
    minHeight: 55,
    borderWidth: 1,
    borderColor: '#E2EAF0',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
  },

  typeSelected: {
    backgroundColor: '#EEF8FD',
    borderColor: BLUE,
  },

  typeText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#6B8190',
  },

  typeTextSelected: {
    color: '#2C586E',
  },

  note: {
    color: '#95A6B0',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
  },

  success: {
    marginTop: 22,
    backgroundColor: '#EFFAF5',
    borderRadius: 13,
    padding: 13,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },

  successCopy: {
    flex: 1,
  },

  successTitle: {
    color: '#25704F',
    fontWeight: '700',
    fontSize: 14,
  },

  successDescription: {
    color: '#5C8370',
    fontSize: 12,
    marginTop: 3,
  },

  savedSection: {
    marginTop: 24,
  },

  savedRow: {
    minHeight: 65,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EFF2F4',
    gap: 10,
  },

  smallAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E5F7F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  savedText: {
    flex: 1,
    gap: 4,
  },

  savedName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#263744',
  },

  savedDetail: {
    fontSize: 12,
    color: '#899EAB',
  },

  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F4',
    gap: 7,
  },

  button: {
    height: 48,
    borderRadius: 25,
    backgroundColor: BLUE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  buttonDisabled: {
    backgroundColor: '#B7CBD7',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  doneButton: {
    alignItems: 'center',
    padding: 7,
  },

  doneText: {
    color: BLUE,
    fontSize: 13,
    fontWeight: '600',
  },
});
