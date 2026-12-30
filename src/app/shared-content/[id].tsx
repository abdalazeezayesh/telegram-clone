
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';

import {
    Alert,
    Image,
    Linking,
    Modal,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { initialConversations1822 } from '../../data/conversations1822';

const BLUE = '#229ED9';

type Tab = 'media' | 'files' | 'links';

type MediaItem = {
  id: string;
  image: string;
  caption: string;
  date: string;
};

type FileItem = {
  id: string;
  title: string;
  size: string;
  date: string;
  extension: string;
};

type LinkItem = {
  id: string;
  title: string;
  url: string;
  description: string;
};

const MEDIA: MediaItem[] = [
  {
    id: 'photo1',
    image: 'https://picsum.photos/seed/telegram1822a/600/600',
    caption: 'Beautiful memories',
    date: 'Dec 18, 2026',
  },
  {
    id: 'photo2',
    image: 'https://picsum.photos/seed/telegram1822b/600/600',
    caption: 'Amazing view',
    date: 'Dec 17, 2026',
  },
  {
    id: 'photo3',
    image: 'https://picsum.photos/seed/telegram1822c/600/600',
    caption: 'A lovely day',
    date: 'Dec 16, 2026',
  },
  {
    id: 'photo4',
    image: 'https://picsum.photos/seed/telegram1822d/600/600',
    caption: 'Weekend photo',
    date: 'Dec 15, 2026',
  },
  {
    id: 'photo5',
    image: 'https://picsum.photos/seed/telegram1822e/600/600',
    caption: 'Nature and colors',
    date: 'Dec 14, 2026',
  },
  {
    id: 'photo6',
    image: 'https://picsum.photos/seed/telegram1822f/600/600',
    caption: 'Travel memories',
    date: 'Dec 13, 2026',
  },
  {
    id: 'photo7',
    image: 'https://picsum.photos/seed/telegram1822g/600/600',
    caption: 'Favorite place',
    date: 'Dec 12, 2026',
  },
  {
    id: 'photo8',
    image: 'https://picsum.photos/seed/telegram1822h/600/600',
    caption: 'Special moment',
    date: 'Dec 11, 2026',
  },
  {
    id: 'photo9',
    image: 'https://picsum.photos/seed/telegram1822i/600/600',
    caption: 'Photo collection',
    date: 'Dec 10, 2026',
  },
];

const FILES: FileItem[] = [
  {
    id: 'file1',
    title: 'Project_Requirements.pdf',
    size: '1.8 MB',
    date: 'Dec 20, 2026',
    extension: 'PDF',
  },
  {
    id: 'file2',
    title: 'Meeting_Notes.docx',
    size: '245 KB',
    date: 'Dec 19, 2026',
    extension: 'DOC',
  },
  {
    id: 'file3',
    title: 'Presentation.pptx',
    size: '3.2 MB',
    date: 'Dec 18, 2026',
    extension: 'PPT',
  },
  {
    id: 'file4',
    title: 'Project_Budget.xlsx',
    size: '120 KB',
    date: 'Dec 16, 2026',
    extension: 'XLS',
  },
  {
    id: 'file5',
    title: 'Source_Files.zip',
    size: '8.5 MB',
    date: 'Dec 14, 2026',
    extension: 'ZIP',
  },
];

const LINKS: LinkItem[] = [
  {
    id: 'link1',
    title: 'React Native',
    url: 'https://reactnative.dev',
    description: 'Official React Native documentation',
  },
  {
    id: 'link2',
    title: 'Expo Documentation',
    url: 'https://docs.expo.dev',
    description: 'Build React Native applications with Expo',
  },
  {
    id: 'link3',
    title: 'GitHub',
    url: 'https://github.com',
    description: 'Code hosting and collaboration platform',
  },
];

function getInitialTab(value?: string): Tab {
  if (value === 'files' || value === 'links') {
    return value;
  }

  return 'media';
}

function fileIcon(extension: string) {
  switch (extension) {
    case 'PDF':
      return 'document-text-outline' as const;
    case 'ZIP':
      return 'archive-outline' as const;
    default:
      return 'document-outline' as const;
  }
}

function fileColor(extension: string) {
  switch (extension) {
    case 'PDF':
      return '#E66C64';
    case 'DOC':
      return '#558BD7';
    case 'PPT':
      return '#E49A54';
    case 'XLS':
      return '#51AA86';
    default:
      return '#8B8ED5';
  }
}

function PhotoTile({
  item,
  onPress,
}: {
  item: MediaItem;
  onPress: () => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <Pressable
      style={styles.photoTile}
      onPress={onPress}
      accessibilityLabel={`View ${item.caption}`}
    >
      <View style={styles.photoPlaceholder}>
        <Ionicons
          name="images-outline"
          size={32}
          color="#91B5C9"
        />
      </View>

      {!failed && (
        <Image
          source={{ uri: item.image }}
          style={styles.photoImage}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
      )}
    </Pressable>
  );
}

export default function SharedContent1822Screen() {
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
    tab?: string;
  }>();

  const chatId =
    typeof params.id === 'string' ? params.id : '';

  const found = initialConversations1822.find(
    (item) => item.id === chatId
  );

  const contactName =
    typeof params.name === 'string' && params.name
      ? params.name
      : found?.name ?? 'Telegram Contact';

  const [activeTab, setActiveTab] = useState<Tab>(
    getInitialTab(params.tab)
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedPhoto, setSelectedPhoto] =
    useState<MediaItem | null>(null);

  const [previewFailed, setPreviewFailed] =
    useState(false);

  const query = search.trim().toLowerCase();

  const visibleMedia = useMemo(
    () =>
      MEDIA.filter(
        (item) =>
          item.caption.toLowerCase().includes(query) ||
          item.date.toLowerCase().includes(query)
      ),
    [query]
  );

  const visibleFiles = useMemo(
    () =>
      FILES.filter((item) =>
        item.title.toLowerCase().includes(query)
      ),
    [query]
  );

  const visibleLinks = useMemo(
    () =>
      LINKS.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.url.toLowerCase().includes(query)
      ),
    [query]
  );

  function changeTab(tab: Tab) {
    setActiveTab(tab);
    setSearch('');
  }

  function openPhoto(item: MediaItem) {
    setPreviewFailed(false);
    setSelectedPhoto(item);
  }

  function movePhoto(direction: number) {
    if (!selectedPhoto) return;

    const index = MEDIA.findIndex(
      (item) => item.id === selectedPhoto.id
    );

    const next = index + direction;

    if (next < 0 || next >= MEDIA.length) {
      return;
    }

    setPreviewFailed(false);
    setSelectedPhoto(MEDIA[next]);
  }

  async function openLink(url: string) {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        'Unable to open link',
        'Please check your internet connection.'
      );
    }
  }

  function showFileInfo(item: FileItem) {
    Alert.alert(
      item.title,
      `Type: ${item.extension}\nSize: ${item.size}\nDate: ${item.date}\n\nThis is a sample file in the UI demo.`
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
          style={styles.headerButton}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color="#263B49"
          />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>
            Shared Media
          </Text>

          <Text
            style={styles.headerSubtitle}
            numberOfLines={1}
          >
            {contactName}
          </Text>
        </View>

        <Pressable
          style={styles.headerButton}
          onPress={() => {
            setSearchOpen((value) => !value);
            setSearch('');
          }}
          accessibilityLabel="Search shared content"
        >
          <Ionicons
            name={searchOpen ? 'close' : 'search-outline'}
            size={24}
            color="#496678"
          />
        </Pressable>
      </View>

      {/* Search */}
      {searchOpen && (
        <View style={styles.searchWrap}>
          <Ionicons
            name="search-outline"
            size={20}
            color="#8CA2B0"
          />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search shared content..."
            placeholderTextColor="#92A5B1"
            style={styles.searchInput}
            autoCorrect={false}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Ionicons
                name="close-circle"
                size={20}
                color="#8CA2B0"
              />
            </Pressable>
          )}
        </View>
      )}

      {/* Tabs */}
      <View style={styles.tabs}>
        {(
          [
            { id: 'media', label: 'Media', count: MEDIA.length },
            { id: 'files', label: 'Files', count: FILES.length },
            { id: 'links', label: 'Links', count: LINKS.length },
          ] as const
        ).map((tab) => (
          <Pressable
            key={tab.id}
            style={[
              styles.tab,
              activeTab === tab.id && styles.activeTab,
            ]}
            onPress={() => changeTab(tab.id)}
          >
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.id && styles.activeTabLabel,
              ]}
            >
              {tab.label}
            </Text>

            <Text
              style={[
                styles.tabCount,
                activeTab === tab.id && styles.activeTabCount,
              ]}
            >
              {tab.count}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === 'media' && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Shared Photos
              </Text>

              <Text style={styles.sectionCount}>
                {visibleMedia.length} items
              </Text>
            </View>

            {visibleMedia.length > 0 ? (
              <View style={styles.gallery}>
                {visibleMedia.map((item) => (
                  <PhotoTile
                    key={item.id}
                    item={item}
                    onPress={() => openPhoto(item)}
                  />
                ))}
              </View>
            ) : (
              <EmptyState label="No media found" />
            )}

            <Text style={styles.demoNote}>
              Sample media images require an internet connection.
            </Text>
          </>
        )}

        {activeTab === 'files' && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Shared Documents
              </Text>

              <Text style={styles.sectionCount}>
                {visibleFiles.length} files
              </Text>
            </View>

            {visibleFiles.length > 0 ? (
              visibleFiles.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.listCard}
                  onPress={() => showFileInfo(item)}
                >
                  <View
                    style={[
                      styles.fileIcon,
                      {
                        backgroundColor: fileColor(
                          item.extension
                        ),
                      },
                    ]}
                  >
                    <Ionicons
                      name={fileIcon(item.extension)}
                      size={25}
                      color="#FFFFFF"
                    />

                    <Text style={styles.extensionText}>
                      {item.extension}
                    </Text>
                  </View>

                  <View style={styles.itemTextWrap}>
                    <Text
                      style={styles.itemTitle}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>

                    <Text style={styles.itemSubtitle}>
                      {item.size} · {item.date}
                    </Text>
                  </View>

                  <Ionicons
                    name="information-circle-outline"
                    size={23}
                    color="#A5B6C2"
                  />
                </Pressable>
              ))
            ) : (
              <EmptyState label="No files found" />
            )}

            <Text style={styles.demoNote}>
              Documents are examples only and cannot be downloaded.
            </Text>
          </>
        )}

        {activeTab === 'links' && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Shared Links
              </Text>

              <Text style={styles.sectionCount}>
                {visibleLinks.length} links
              </Text>
            </View>

            {visibleLinks.length > 0 ? (
              visibleLinks.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.linkCard}
                  onPress={() => openLink(item.url)}
                >
                  <View style={styles.linkIcon}>
                    <Ionicons
                      name="link-outline"
                      size={24}
                      color={BLUE}
                    />
                  </View>

                  <View style={styles.itemTextWrap}>
                    <Text style={styles.itemTitle}>
                      {item.title}
                    </Text>

                    <Text
                      style={styles.itemSubtitle}
                      numberOfLines={2}
                    >
                      {item.description}
                    </Text>

                    <Text
                      style={styles.linkUrl}
                      numberOfLines={1}
                    >
                      {item.url}
                    </Text>
                  </View>

                  <Ionicons
                    name="open-outline"
                    size={19}
                    color="#A0B0BC"
                  />
                </Pressable>
              ))
            ) : (
              <EmptyState label="No links found" />
            )}
          </>
        )}
      </ScrollView>

      {/* Full Screen Photo Preview */}
      <Modal
        visible={selectedPhoto !== null}
        animationType="fade"
        onRequestClose={() => setSelectedPhoto(null)}
      >
        <SafeAreaView
          style={styles.viewer}
          edges={['top', 'bottom']}
        >
          <View style={styles.viewerHeader}>
            <Pressable
              style={styles.viewerButton}
              onPress={() => setSelectedPhoto(null)}
            >
              <Ionicons
                name="close"
                size={28}
                color="#FFFFFF"
              />
            </Pressable>

            <Text style={styles.viewerTitle}>
              {selectedPhoto
                ? `${MEDIA.findIndex(
                    (item) => item.id === selectedPhoto.id
                  ) + 1} of ${MEDIA.length}`
                : ''}
            </Text>

            <View style={styles.viewerButton} />
          </View>

          <View style={styles.viewerContent}>
            {selectedPhoto && (
              <>
                <View style={styles.viewerImageArea}>
                  {!previewFailed ? (
                    <Image
                      source={{
                        uri: selectedPhoto.image,
                      }}
                      style={styles.viewerImage}
                      resizeMode="contain"
                      onError={() =>
                        setPreviewFailed(true)
                      }
                    />
                  ) : (
                    <Ionicons
                      name="image-outline"
                      size={68}
                      color="#AAB4C0"
                    />
                  )}
                </View>

                <View style={styles.viewerActions}>
                  <Pressable
                    style={styles.arrowButton}
                    onPress={() => movePhoto(-1)}
                    accessibilityLabel="Previous photo"
                  >
                    <Ionicons
                      name="chevron-back"
                      size={26}
                      color="#FFFFFF"
                    />
                  </Pressable>

                  <View style={styles.viewerCaptionWrap}>
                    <Text style={styles.viewerCaption}>
                      {selectedPhoto.caption}
                    </Text>

                    <Text style={styles.viewerDate}>
                      {selectedPhoto.date}
                    </Text>
                  </View>

                  <Pressable
                    style={styles.arrowButton}
                    onPress={() => movePhoto(1)}
                    accessibilityLabel="Next photo"
                  >
                    <Ionicons
                      name="chevron-forward"
                      size={26}
                      color="#FFFFFF"
                    />
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons
        name="folder-open-outline"
        size={54}
        color="#B3C7D3"
      />

      <Text style={styles.emptyLabel}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F7FA',
  },

  header: {
    height: 64,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    elevation: 2,
  },

  headerButton: {
    width: 49,
    height: 49,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitleWrap: {
    flex: 1,
    paddingLeft: 8,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#263B49',
  },

  headerSubtitle: {
    fontSize: 12,
    color: '#8A9DAA',
    marginTop: 3,
  },

  searchWrap: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 17,
    height: 53,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#273D49',
  },

  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6EDF1',
  },

  tab: {
    flex: 1,
    height: 57,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },

  activeTab: {
    borderBottomColor: BLUE,
  },

  tabLabel: {
    fontSize: 14,
    color: '#899CA8',
    fontWeight: '600',
  },

  activeTabLabel: {
    color: BLUE,
  },

  tabCount: {
    fontSize: 11,
    color: '#B1C0C9',
  },

  activeTabCount: {
    color: BLUE,
  },

  content: {
    flex: 1,
  },

  contentInner: {
    paddingBottom: 42,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: 21,
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2B4352',
  },

  sectionCount: {
    fontSize: 12,
    color: '#8BA0AD',
  },

  gallery: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 5,
  },

  photoTile: {
    width: '33.333%',
    aspectRatio: 1,
    padding: 3,
  },

  photoPlaceholder: {
    flex: 1,
    backgroundColor: '#DCEAF2',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },

  photoImage: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 3,
    right: 3,
    width: 'auto',
    height: 'auto',
    borderRadius: 8,
  },

  listCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 13,
    marginBottom: 10,
    borderRadius: 15,
    minHeight: 82,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  fileIcon: {
    width: 55,
    height: 59,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 1,
  },

  extensionText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },

  itemTextWrap: {
    flex: 1,
  },

  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2F4655',
  },

  itemSubtitle: {
    fontSize: 12,
    color: '#91A2AE',
    marginTop: 6,
    lineHeight: 17,
  },

  linkCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 13,
    marginBottom: 10,
    borderRadius: 15,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    minHeight: 106,
  },

  linkIcon: {
    width: 46,
    height: 46,
    backgroundColor: '#E6F5FC',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  linkUrl: {
    marginTop: 7,
    color: BLUE,
    fontSize: 11,
  },

  empty: {
    alignItems: 'center',
    marginTop: 85,
    gap: 13,
  },

  emptyLabel: {
    color: '#8A9FAB',
    fontSize: 15,
  },

  demoNote: {
    color: '#A2B0BC',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 23,
    paddingHorizontal: 17,
  },

  viewer: {
    flex: 1,
    backgroundColor: '#101820',
  },

  viewerHeader: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 9,
  },

  viewerButton: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },

  viewerTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  viewerContent: {
    flex: 1,
  },

  viewerImageArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  viewerImage: {
    width: '100%',
    height: '100%',
  },

  viewerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 25,
    gap: 10,
  },

  arrowButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#283947',
    justifyContent: 'center',
    alignItems: 'center',
  },

  viewerCaptionWrap: {
    flex: 1,
    alignItems: 'center',
  },

  viewerCaption: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },

  viewerDate: {
    color: '#A6B7C4',
    fontSize: 12,
    marginTop: 6,
  },
});
