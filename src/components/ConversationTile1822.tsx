
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';

import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import type { Conversation1822 } from '../data/conversations1822';

type Props = {
  conversation: Conversation1822;
  onOpen: () => void;
  onLongPress: () => void;
};

function ConversationTile1822({
  conversation,
  onOpen,
  onLongPress,
}: Props) {
  const hasUnread = conversation.unread > 0;

  return (
    <Pressable
      onPress={onOpen}
      onLongPress={onLongPress}
      delayLongPress={350}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
    >
      {/* Avatar */}
      <View
        style={[
          styles.avatar,
          { backgroundColor: conversation.avatarColor },
        ]}
      >
        {conversation.kind === 'group' ? (
          <Ionicons name="people" size={28} color="#FFFFFF" />
        ) : conversation.kind === 'channel' ? (
          <Ionicons name="megaphone" size={27} color="#FFFFFF" />
        ) : (
          <Text style={styles.initials}>
            {conversation.initials}
          </Text>
        )}
      </View>

      {/* Conversation Details */}
      <View style={styles.details}>
        <View style={styles.nameRow}>
          <Text
            numberOfLines={1}
            style={styles.name}
          >
            {conversation.name}
          </Text>

          {conversation.muted && (
            <Ionicons
              name="volume-mute"
              size={15}
              color="#A0ABB4"
            />
          )}

          {conversation.pinned && (
            <Ionicons
              name="pin"
              size={14}
              color="#98A5AF"
            />
          )}
        </View>

        <View style={styles.previewRow}>
          {conversation.outgoing && (
            <Ionicons
              name="checkmark-done"
              size={17}
              color="#229ED9"
            />
          )}

          <Text
            numberOfLines={1}
            style={[
              styles.preview,
              hasUnread && styles.unreadPreview,
            ]}
          >
            {conversation.preview}
          </Text>
        </View>
      </View>

      {/* Time & Unread Count */}
      <View style={styles.rightSide}>
        <Text
          numberOfLines={1}
          style={[
            styles.time,
            hasUnread && !conversation.muted && styles.unreadTime,
          ]}
        >
          {conversation.time}
        </Text>

        {hasUnread ? (
          <View
            style={[
              styles.unreadBadge,
              conversation.muted && styles.mutedBadge,
            ]}
          >
            <Text style={styles.unreadNumber}>
              {conversation.unread > 99
                ? '99+'
                : conversation.unread}
            </Text>
          </View>
        ) : (
          <View style={styles.badgePlaceholder} />
        )}
      </View>
    </Pressable>
  );
}

export default memo(ConversationTile1822);

const styles = StyleSheet.create({
  container: {
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingLeft: 16,
    paddingRight: 18,
    paddingVertical: 10,
    gap: 13,
  },

  pressed: {
    backgroundColor: '#F0F6FA',
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initials: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  details: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
    minWidth: 0,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  name: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#24313A',
  },

  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  preview: {
    flex: 1,
    fontSize: 13,
    color: '#84939E',
  },

  unreadPreview: {
    color: '#647784',
    fontWeight: '500',
  },

  rightSide: {
    width: 65,
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 10,
  },

  time: {
    fontSize: 11,
    color: '#9BA8B2',
  },

  unreadTime: {
    color: '#229ED9',
  },

  unreadBadge: {
    minWidth: 21,
    height: 21,
    borderRadius: 11,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#229ED9',
  },

  mutedBadge: {
    backgroundColor: '#B7C0C7',
  },

  unreadNumber: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  badgePlaceholder: {
    height: 21,
  },
});
