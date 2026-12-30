
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';

import {
    FlatList,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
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

type Country = {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
};

const COUNTRIES: Country[] = [
  { code: 'PS', name: 'Palestine', dialCode: '+970', flag: '🇵🇸' },
  { code: 'JO', name: 'Jordan', dialCode: '+962', flag: '🇯🇴' },
  { code: 'EG', name: 'Egypt', dialCode: '+20', flag: '🇪🇬' },
  { code: 'SA', name: 'Saudi Arabia', dialCode: '+966', flag: '🇸🇦' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971', flag: '🇦🇪' },
  { code: 'QA', name: 'Qatar', dialCode: '+974', flag: '🇶🇦' },
  { code: 'TR', name: 'Turkey', dialCode: '+90', flag: '🇹🇷' },
  { code: 'LB', name: 'Lebanon', dialCode: '+961', flag: '🇱🇧' },
  { code: 'SY', name: 'Syria', dialCode: '+963', flag: '🇸🇾' },
  { code: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪' },
  { code: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷' },
  { code: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳' },
];

export default function NumberEntryScreen() {
  const [country, setCountry] = useState<Country>(COUNTRIES[0]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const filteredCountries = COUNTRIES.filter((item) => {
    const keyword = search.toLowerCase().trim();

    return (
      item.name.toLowerCase().includes(keyword) ||
      item.dialCode.includes(keyword)
    );
  });

  function handlePhoneChange(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 13);

    setPhoneNumber(digits);
    setError('');
  }

  function handleSelectCountry(selectedCountry: Country) {
    setCountry(selectedCountry);
    setCountryModalVisible(false);
    setSearch('');
    setError('');
  }

  function handleContinue() {
    Keyboard.dismiss();

    const digits = phoneNumber.replace(/\D/g, '');

    if (!digits) {
      setError('Please enter your phone number.');
      return;
    }

    if (digits.length < 7 || digits.length > 13) {
      setError('Please enter a valid phone number.');
      return;
    }

    // Remove a local trunk prefix for this demo.
    const nationalNumber = digits.replace(/^0+/, '');

    const fullPhoneNumber =
      `${country.dialCode} ${nationalNumber}`;

    router.push({
      pathname: '/code-check',
      params: {
        phone: fullPhoneNumber,
      },
    });
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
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
                color="#263238"
                size={25}
              />
            </Pressable>

            <Text style={styles.headerTitle}>
              Your Phone Number
            </Text>
          </View>

          {/* Main Content */}
          <View style={styles.mainContent}>
            <View style={styles.iconBackground}>
              <Ionicons
                name="phone-portrait-outline"
                size={66}
                color="#229ED9"
              />
            </View>

            <Text style={styles.title}>
              Your Phone Number
            </Text>

            <Text style={styles.description}>
              Please confirm your country code and
              {'\n'}
              enter your phone number.
            </Text>

            {/* Country Selector */}
            <View style={styles.form}>
              <Text style={styles.label}>
                COUNTRY
              </Text>

              <Pressable
                style={styles.countryBox}
                onPress={() => {
                  Keyboard.dismiss();
                  setCountryModalVisible(true);
                }}
                accessibilityRole="button"
              >
                <Text style={styles.flag}>
                  {country.flag}
                </Text>

                <Text style={styles.countryName}>
                  {country.name}
                </Text>

                <Ionicons
                  name="chevron-down"
                  size={20}
                  color="#8A98A4"
                />
              </Pressable>

              {/* Phone Input */}
              <Text style={[styles.label, styles.phoneLabel]}>
                PHONE NUMBER
              </Text>

              <View
                style={[
                  styles.phoneBox,
                  error ? styles.errorBorder : null,
                ]}
              >
                <View style={styles.dialCodeBox}>
                  <Text style={styles.dialCode}>
                    {country.dialCode}
                  </Text>
                </View>

                <TextInput
                  style={styles.phoneInput}
                  value={phoneNumber}
                  onChangeText={handlePhoneChange}
                  placeholder="Phone number"
                  placeholderTextColor="#A5B0B8"
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  maxLength={13}
                  selectionColor="#229ED9"
                />
              </View>

              {error ? (
                <View style={styles.errorRow}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={16}
                    color="#E05252"
                  />

                  <Text style={styles.errorText}>
                    {error}
                  </Text>
                </View>
              ) : null}

              <Text style={styles.helpText}>
                We'll use this number for the demo
                verification process.
              </Text>
            </View>
          </View>

          {/* Continue Button */}
          <View style={styles.bottomArea}>
            <Pressable
              style={({ pressed }) => [
                styles.continueButton,
                pressed && styles.pressedButton,
              ]}
              onPress={handleContinue}
              accessibilityRole="button"
            >
              <Text style={styles.continueText}>
                Continue
              </Text>

              <Ionicons
                name="arrow-forward"
                size={21}
                color="#FFFFFF"
              />
            </Pressable>

            <Text style={styles.demoNote}>
              Demo application — no real SMS will be sent.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Country Selection Modal */}
      <Modal
        visible={countryModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCountryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setCountryModalVisible(false)}
          />

          <SafeAreaView
            style={styles.modalCard}
            edges={['bottom']}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Select Country
              </Text>

              <Pressable
                onPress={() => setCountryModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close country selector"
              >
                <Ionicons
                  name="close"
                  size={25}
                  color="#5E6C78"
                />
              </Pressable>
            </View>

            <View style={styles.searchBox}>
              <Ionicons
                name="search-outline"
                size={20}
                color="#8A98A4"
              />

              <TextInput
                style={styles.searchInput}
                placeholder="Search country or code"
                placeholderTextColor="#9CA9B3"
                value={search}
                onChangeText={setSearch}
                autoCapitalize="none"
              />
            </View>

            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.code}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable
                  style={styles.countryRow}
                  onPress={() => handleSelectCountry(item)}
                >
                  <Text style={styles.rowFlag}>
                    {item.flag}
                  </Text>

                  <Text style={styles.rowCountry}>
                    {item.name}
                  </Text>

                  <Text style={styles.rowCode}>
                    {item.dialCode}
                  </Text>

                  {country.code === item.code ? (
                    <Ionicons
                      name="checkmark"
                      color="#229ED9"
                      size={22}
                    />
                  ) : null}
                </Pressable>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>
                  No countries found.
                </Text>
              }
            />
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  scrollContent: {
    flexGrow: 1,
  },

  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
  },

  backButton: {
    padding: 8,
    marginRight: 17,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '600',
    color: '#263238',
  },

  mainContent: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 27,
    paddingTop: 35,
  },

  iconBackground: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#EAF7FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 29,
  },

  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#202B33',
    textAlign: 'center',
  },

  description: {
    color: '#81909C',
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 15,
  },

  form: {
    width: '100%',
    marginTop: 43,
  },

  label: {
    color: '#748894',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 10,
  },

  countryBox: {
    height: 60,
    borderWidth: 1.3,
    borderColor: '#DFE6EB',
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    gap: 12,
  },

  flag: {
    fontSize: 27,
  },

  countryName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#263238',
  },

  phoneLabel: {
    marginTop: 28,
  },

  phoneBox: {
    height: 60,
    borderWidth: 1.3,
    borderColor: '#DFE6EB',
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },

  dialCodeBox: {
    paddingHorizontal: 16,
    borderRightWidth: 1,
    borderRightColor: '#E7EDF1',
    height: '60%',
    justifyContent: 'center',
  },

  dialCode: {
    color: '#229ED9',
    fontSize: 17,
    fontWeight: '700',
  },

  phoneInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 15,
    fontSize: 17,
    color: '#263238',
  },

  errorBorder: {
    borderColor: '#E05252',
  },

  errorRow: {
    marginTop: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  errorText: {
    color: '#E05252',
    fontSize: 12,
  },

  helpText: {
    marginTop: 15,
    color: '#94A2AC',
    fontSize: 12,
    lineHeight: 20,
  },

  bottomArea: {
    paddingHorizontal: 27,
    paddingBottom: 29,
    paddingTop: 40,
    alignItems: 'center',
  },

  continueButton: {
    width: '100%',
    height: 58,
    backgroundColor: '#229ED9',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    elevation: 3,
  },

  pressedButton: {
    opacity: 0.85,
  },

  continueText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },

  demoNote: {
    marginTop: 17,
    fontSize: 11,
    color: '#A0ACB5',
    textAlign: 'center',
  },

  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },

 modalBackdrop: {
  position: 'absolute',
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
},

  modalCard: {
    maxHeight: '75%',
    minHeight: 350,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingTop: 20,
    paddingBottom: 15,
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 23,
    marginBottom: 19,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#263238',
  },

  searchBox: {
    marginHorizontal: 20,
    marginBottom: 15,
    borderRadius: 12,
    backgroundColor: '#F1F5F7',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    height: 48,
    gap: 9,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#263238',
  },

  countryRow: {
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#EEF1F4',
  },

  rowFlag: {
    fontSize: 25,
  },

  rowCountry: {
    flex: 1,
    color: '#263238',
    fontSize: 15,
  },

  rowCode: {
    color: '#84939E',
    fontSize: 14,
  },

  emptyText: {
    padding: 25,
    textAlign: 'center',
    color: '#8A98A4',
  },
});
