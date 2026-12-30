
/** Sample information for this local UI prototype. */
export function getChannelSubscribers1822(channelId: string): number {
  if (channelId === 'ch01') return 1240;
  if (channelId === 'ch02') return 865;
  return 1;
}

export function getChannelSampleLink1822(
  channelId: string,
  isPublic: boolean
): string {
  if (!isPublic) return 'Private channel — no public link';
  const safeId = channelId.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
  // Not an actual Telegram channel address.
  return `t.me/telegram1822_demo_${safeId}`;
}
