
import {
    useCallback,
    useMemo,
    useState,
} from 'react';

import { Ionicons } from '@expo/vector-icons';

import {
    router,
    useFocusEffect,
} from 'expo-router';

import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
    CHAT_FONT_SIZES1822,
    DEFAULT_CHAT_APPEARANCE1822,
    getChatPalette1822,
    loadChatAppearance1822,
    saveChatAppearance1822,
    type ChatAppearance1822,
    type ChatColor1822,
    type ChatFontSize1822,
    type ChatTheme1822,
} from '../data/chatAppearance1822';

const BLUE = '#229ED9';

const COLORS: {
  key: ChatColor1822;
  title: string;
  swatch: string;
}[] = [
  {
    key: 'classic',
    title: 'Classic',
    swatch: '#7BCF94',
  },
  {
    key: 'blue',
    title: 'Ocean Blue',
    swatch: '#68B9EE',
  },
  {
    key: 'purple',
    title: 'Purple',
    swatch: '#AC8AE8',
  },
];

const SIZES: {
  key: ChatFontSize1822;
  title: string;
}[] = [
  { key: 'small', title: 'Small' },
  { key: 'medium', title: 'Medium' },
  { key: 'large', title: 'Large' },
];

export default function ChatAppearanceScreen() {
  const [appearance, setAppearance] =
    useState<ChatAppearance1822>(
      DEFAULT_CHAT_APPEARANCE1822
    );

  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load the saved preferences on every visit.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoaded(false);

      loadChatAppearance1822().then((value) => {
        if (active) {
          setAppearance(value);
          setLoaded(true);
        }
      });

      return () => {
        active = false;
      };
    }, [])
  );

  const palette = useMemo(
    () => getChatPalette1822(appearance),
    [appearance]
  );

  const messageSize =
    CHAT_FONT_SIZES1822[appearance.fontSize];

  function setTheme(theme: ChatTheme1822) {
    setAppearance((current) => ({
      ...current,
      theme,
    }));
  }

  function setColor(color: ChatColor1822) {
    setAppearance((current) => ({
      ...current,
      color,
    }));
  }

  function setFontSize(
    fontSize: ChatFontSize1822
  ) {
    setAppearance((current) => ({
      ...current,
      fontSize,
    }));
  }

  // Save the preferences to this device.
  async function save() {
    if (!loaded || saving) return;

    setSaving(true);

    try {
      await saveChatAppearance1822(appearance);

      Alert.alert(
        'Saved!',
        'Your chat appearance is updated.',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );

    } catch (error) {
      console.warn(
        'Appearance save failed:',
        error
      );

      Alert.alert(
        'Error',
        'Could not save your preferences.'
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
          style={styles.back}
          onPress={() => router.back()}
          accessibilityLabel="Back to settings"
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#263744"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Chat Appearance
        </Text>
      </View>

      {!loaded ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={BLUE}
          />
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.caption}>
              Choose how your private and group chats look.
            </Text>

            {/* Theme Selection */}
            <Text style={styles.sectionLabel}>
              THEME
            </Text>

            <View style={styles.choiceRow}>
              {(
                ['light', 'dark'] as ChatTheme1822[]
              ).map((theme) => (
                <Pressable
                  key={theme}
                  onPress={() => setTheme(theme)}
                  style={[
                    styles.choice,
                    appearance.theme === theme &&
                      styles.choiceActive,
                  ]}
                >
                  <Ionicons
                    name={
                      theme === 'light'
                        ? 'sunny-outline'
                        : 'moon-outline'
                    }
                    size={21}
                    color={
                      appearance.theme === theme
                        ? BLUE
                        : '#8399A6'
                    }
                  />

                  <Text
                    style={[
                      styles.choiceText,
                      appearance.theme === theme &&
                        styles.choiceTextActive,
                    ]}
                  >
                    {theme === 'light'
                      ? 'Light'
                      : 'Dark'}
                  </Text>

                  {appearance.theme === theme && (
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={BLUE}
                    />
                  )}
                </Pressable>
              ))}
            </View>

            {/* Bubble Color */}
            <Text style={styles.sectionLabel}>
              MESSAGE COLOR
            </Text>

            <View style={styles.colorRow}>
              {COLORS.map((option) => (
                <Pressable
                  key={option.key}
                  onPress={() =>
                    setColor(option.key)
                  }
                  style={[
                    styles.colorOption,
                    appearance.color === option.key &&
                      styles.colorActive,
                  ]}
                >
                  <View
                    style={[
                      styles.swatch,
                      {
                        backgroundColor:
                          option.swatch,
                      },
                    ]}
                  >
                    {appearance.color ===
                      option.key && (
                      <Ionicons
                        name="checkmark"
                        size={23}
                        color="#FFFFFF"
                      />
                    )}
                  </View>

                  <Text style={styles.colorText}>
                    {option.title}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Font Size */}
            <Text style={styles.sectionLabel}>
              TEXT SIZE
            </Text>

            <View style={styles.sizeRow}>
              {SIZES.map((size) => (
                <Pressable
                  key={size.key}
                  onPress={() =>
                    setFontSize(size.key)
                  }
                  style={[
                    styles.sizeOption,
                    appearance.fontSize ===
                      size.key &&
                      styles.sizeActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.sizeText,
                      appearance.fontSize ===
                        size.key &&
                        styles.sizeTextActive,
                    ]}
                  >
                    {size.title}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Live Preview */}
            <Text style={styles.sectionLabel}>
              LIVE CHAT PREVIEW
            </Text>

            <View
              style={[
                styles.preview,
                {
                  backgroundColor:
                    palette.background,
                  borderColor: palette.border,
                },
              ]}
            >
              <View
                style={[
                  styles.previewHeader,
                  {
                    backgroundColor:
                      palette.header,
                    borderBottomColor:
                      palette.border,
                  },
                ]}
              >
                <View style={styles.previewAvatar}>
                  <Text
                    style={styles.previewAvatarText}
                  >
                    S
                  </Text>
                </View>

                <View>
                  <Text
                    style={[
                      styles.previewName,
                      { color: palette.text },
                    ]}
                  >
                    Salma Khaled
                  </Text>

                  <Text
                    style={[
                      styles.previewStatus,
                      { color: palette.secondary },
                    ]}
                  >
                    last seen recently
                  </Text>
                </View>
              </View>

              <View style={styles.previewMessages}>
                {/* Incoming */}
                <View
                  style={[
                    styles.previewBubble,
                    styles.previewIncoming,
                    {
                      backgroundColor:
                        palette.incoming,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.previewBody,
                      {
                        color: palette.text,
                        fontSize: messageSize,
                        lineHeight: messageSize + 7,
                      },
                    ]}
                  >
                    Hey! How are you? 👋
                  </Text>

                  <Text
                    style={[
                      styles.previewTime,
                      {
                        color: palette.secondary,
                      },
                    ]}
                  >
                    10:30 AM
                  </Text>
                </View>

                {/* Outgoing */}
                <View
                  style={[
                    styles.previewBubble,
                    styles.previewOutgoing,
                    {
                      backgroundColor:
                        palette.outgoing,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.previewBody,
                      {
                        color: palette.text,
                        fontSize: messageSize,
                        lineHeight: messageSize + 7,
                      },
                    ]}
                  >
                    I am doing great! 😊
                  </Text>

                  <Text
                    style={[
                      styles.previewTime,
                      {
                        color: palette.secondary,
                      },
                    ]}
                  >
                    10:31 AM ✓✓
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.previewInput,
                  {
                    backgroundColor:
                      palette.header,
                    borderTopColor:
                      palette.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: palette.secondary,
                  }}
                >
                  Message
                </Text>

                <Ionicons
                  name="send"
                  color={palette.accent}
                  size={19}
                />
              </View>
            </View>

            {/* Reset */}
            <Pressable
              style={styles.reset}
              onPress={() =>
                setAppearance({
                  ...DEFAULT_CHAT_APPEARANCE1822,
                })
              }
            >
              <Ionicons
                name="refresh-outline"
                size={18}
                color={BLUE}
              />

              <Text style={styles.resetText}>
                Reset to defaults
              </Text>
            </Pressable>

            <Text style={styles.note}>
              Changes affect chat screens after you save.
              They do not change the Inbox or channel
              feed theme.
            </Text>
          </ScrollView>

          {/* Save */}
          <View style={styles.footer}>
            <Pressable
              onPress={() => void save()}
              disabled={saving}
              style={[
                styles.saveButton,
                saving && styles.disabled,
              ]}
            >
              <Ionicons
                name="checkmark"
                color="#FFFFFF"
                size={20}
              />

              <Text style={styles.saveText}>
                {saving
                  ? 'Saving...'
                  : 'Save Changes'}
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
    backgroundColor: '#F5F8FA',
  },

  header: {
    height: 64,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5EDF2',
  },

  back: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#263744',
    marginLeft: 6,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    paddingHorizontal: 17,
    paddingBottom: 28,
  },

  caption: {
    color: '#788D9B',
    fontSize: 13,
    marginTop: 19,
    lineHeight: 20,
  },

  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#698999',
    marginTop: 25,
    marginBottom: 10,
    letterSpacing: 0.4,
  },

  choiceRow: {
    flexDirection: 'row',
    gap: 10,
  },

  choice: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E9EE',
    borderRadius: 13,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  choiceActive: {
    borderColor: BLUE,
    backgroundColor: '#EFF9FE',
  },

  choiceText: {
    fontWeight: '600',
    color: '#677E8D',
  },

  choiceTextActive: {
    color: BLUE,
  },

  colorRow: {
    flexDirection: 'row',
    gap: 9,
  },

  colorOption: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 13,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 8,
  },

  colorActive: {
    backgroundColor: '#FFFFFF',
    borderColor: BLUE,
  },

  swatch: {
    height: 40,
    width: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  colorText: {
    fontSize: 12,
    color: '#4D6574',
    fontWeight: '600',
    textAlign: 'center',
  },

  sizeRow: {
    flexDirection: 'row',
    backgroundColor: '#E7EEF2',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },

  sizeOption: {
    flex: 1,
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: 'center',
  },

  sizeActive: {
    backgroundColor: '#FFFFFF',
    elevation: 1,
  },

  sizeText: {
    fontSize: 13,
    color: '#78909E',
    fontWeight: '600',
  },

  sizeTextActive: {
    color: BLUE,
  },

  preview: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },

  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
  },

  previewAvatar: {
    backgroundColor: '#65A7D8',
    borderRadius: 20,
    height: 38,
    width: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },

  previewAvatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  previewName: {
    fontSize: 14,
    fontWeight: '700',
  },

  previewStatus: {
    fontSize: 11,
    marginTop: 3,
  },

  previewMessages: {
    padding: 14,
    gap: 12,
    minHeight: 164,
  },

  previewBubble: {
    padding: 10,
    maxWidth: '86%',
    borderRadius: 13,
  },

  previewIncoming: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 3,
  },

  previewOutgoing: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 3,
  },

  previewBody: {
    fontWeight: '400',
  },

  previewTime: {
    alignSelf: 'flex-end',
    fontSize: 10,
    marginTop: 5,
  },

  previewInput: {
    padding: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
  },

  reset: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
    padding: 15,
  },

  resetText: {
    color: BLUE,
    fontWeight: '700',
    fontSize: 13,
  },

  note: {
    color: '#99A8B3',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },

  footer: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7EDF1',
  },

  saveButton: {
    backgroundColor: BLUE,
    minHeight: 48,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  disabled: {
    opacity: 0.5,
  },

  saveText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
