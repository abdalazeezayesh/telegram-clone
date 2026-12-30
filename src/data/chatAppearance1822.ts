
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ChatTheme1822 = 'light' | 'dark';

export type ChatColor1822 =
  | 'classic'
  | 'blue'
  | 'purple';

export type ChatFontSize1822 =
  | 'small'
  | 'medium'
  | 'large';

export type ChatAppearance1822 = {
  theme: ChatTheme1822;
  color: ChatColor1822;
  fontSize: ChatFontSize1822;
};

export const CHAT_APPEARANCE_KEY1822 =
  '@telegram_1822_chat_appearance_v1';

export const DEFAULT_CHAT_APPEARANCE1822:
  ChatAppearance1822 = {
    theme: 'light',
    color: 'classic',
    fontSize: 'medium',
  };

export const CHAT_FONT_SIZES1822:
  Record<ChatFontSize1822, number> = {
    small: 14,
    medium: 16,
    large: 19,
  };

export function getChatPalette1822(
  settings: ChatAppearance1822
) {
  const dark = settings.theme === 'dark';

  const accent =
    settings.color === 'purple'
      ? '#9168DB'
      : '#229ED9';

  const lightOutgoing = {
    classic: '#D9F8CF',
    blue: '#DAF0FF',
    purple: '#EDE2FF',
  };

  const darkOutgoing = {
    classic: '#31584A',
    blue: '#20516C',
    purple: '#51406D',
  };

  return {
    accent,

    background: dark
      ? '#0E1821'
      : '#E8F0F5',

    header: dark
      ? '#1C2A36'
      : '#FFFFFF',

    card: dark
      ? '#243441'
      : '#FFFFFF',

    incoming: dark
      ? '#263A48'
      : '#FFFFFF',

    outgoing: dark
      ? darkOutgoing[settings.color]
      : lightOutgoing[settings.color],

    text: dark
      ? '#F2F6F9'
      : '#263642',

    secondary: dark
      ? '#A5B7C5'
      : '#7E8C94',

    border: dark
      ? '#354857'
      : '#E1EAF0',

    date: dark
      ? '#385466'
      : 'rgba(83,126,148,0.72)',

    disabled: dark
      ? '#536F82'
      : '#9FCBDF',
  };
}

function validAppearance(
  value: unknown
): value is ChatAppearance1822 {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value)
  ) {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    (item.theme === 'light' ||
      item.theme === 'dark') &&

    (item.color === 'classic' ||
      item.color === 'blue' ||
      item.color === 'purple') &&

    (item.fontSize === 'small' ||
      item.fontSize === 'medium' ||
      item.fontSize === 'large')
  );
}

export async function loadChatAppearance1822():
  Promise<ChatAppearance1822> {

  try {
    const raw = await AsyncStorage.getItem(
      CHAT_APPEARANCE_KEY1822
    );

    if (!raw) {
      return {
        ...DEFAULT_CHAT_APPEARANCE1822,
      };
    }

    const parsed: unknown = JSON.parse(raw);

    return validAppearance(parsed)
      ? parsed
      : { ...DEFAULT_CHAT_APPEARANCE1822 };

  } catch (error) {
    console.warn(
      'Could not load chat appearance:',
      error
    );

    return {
      ...DEFAULT_CHAT_APPEARANCE1822,
    };
  }
}

export async function saveChatAppearance1822(
  settings: ChatAppearance1822
): Promise<void> {

  await AsyncStorage.setItem(
    CHAT_APPEARANCE_KEY1822,
    JSON.stringify(settings)
  );
}
