import type { ComponentRef } from 'react';
import { useRef, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';

import {
    ActivityIndicator,
    Keyboard,
    Pressable,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

const DEMO_CODE = '12345';
const SESSION_KEY = '@telegram_1822_logged_in';

export default function CodeCheckScreen() {
  const { phone } = useLocalSearchParams<{
    phone?: string;
  }>();

  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  async function handleCodeChange(value: string) {
    if (checking) return;

    const cleanCode = value.replace(/\D/g, '').slice(0, 5);

    setCode(cleanCode);
    setError('');

    if (cleanCode.length !== 5) return;

    if (cleanCode !== DEMO_CODE) {
      setError('Incorrect code. Please try again.');
      return;
    }

    setChecking(true);
    Keyboard.dismiss();

    try {
      await AsyncStorage.setItem(SESSION_KEY, 'true');
      router.replace('/inbox');
    } catch {
      setError('Unable to save your session. Try again.');
      setChecking(false);
    }
  }

  function clearCode() {
    setCode('');
    setError('');
    inputRef.current?.focus();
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
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color="#263238"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Verification Code
        </Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons
            name="lock-closed-outline"
            color="#229ED9"
            size={60}
          />
        </View>

        <Text style={styles.title}>
          Enter Code
        </Text>

        <Text style={styles.description}>
          Enter the 5-digit demo verification code
          {'\n'}
          for the phone number below.
        </Text>

        <View style={styles.phoneRow}>
          <Text style={styles.phoneText}>
            {phone || 'Your phone number'}
          </Text>

          <Pressable onPress={() => router.back()}>
            <Ionicons
              name="pencil-outline"
              size={18}
              color="#229ED9"
            />
          </Pressable>
        </View>

        {/* Code Boxes */}
        <View style={styles.codeContainer}>
          <Pressable
            style={styles.codeRow}
            onPress={() => inputRef.current?.focus()}
          >
            {Array.from({ length: 5 }).map((_, index) => {
              const digit = code[index] || '';
              const active = index === code.length;
              const hasError = Boolean(error);

              return (
                <View
                  key={index}
                  style={[
                    styles.codeBox,
                    active && styles.activeCodeBox,
                    hasError && styles.errorCodeBox,
                  ]}
                >
                  <Text style={styles.digit}>
                    {digit}
                  </Text>
                </View>
              );
            })}
          </Pressable>

          <TextInput
            ref={inputRef}
            style={styles.hiddenInput}
            value={code}
            onChangeText={handleCodeChange}
            keyboardType="number-pad"
            maxLength={5}
            autoFocus
            caretHidden
            editable={!checking}
            autoComplete="one-time-code"
          />
        </View>

        {error ? (
          <View style={styles.errorRow}>
            <Ionicons
              name="alert-circle-outline"
              size={17}
              color="#E05252"
            />

            <Text style={styles.errorText}>
              {error}
            </Text>
          </View>
        ) : null}

        {checking ? (
          <ActivityIndicator
            style={styles.loader}
            size="small"
            color="#229ED9"
          />
        ) : null}

        <Pressable
          style={styles.clearButton}
          onPress={clearCode}
          disabled={checking}
        >
          <Ionicons
            name="refresh-outline"
            size={18}
            color="#229ED9"
          />

          <Text style={styles.clearText}>
            Clear code
          </Text>
        </Pressable>

        <View style={styles.demoBox}>
          <Ionicons
            name="information-circle-outline"
            size={22}
            color="#229ED9"
          />

          <View style={styles.demoContent}>
            <Text style={styles.demoTitle}>
              Demo Verification
            </Text>

            <Text style={styles.demoDescription}>
              Use the code 12345 to continue.
              No SMS will be sent.
            </Text>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Didn't receive a code?
        </Text>

        <Text style={styles.footerNote}>
          This is a local demonstration.
        </Text>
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

  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 55,
  },

  iconCircle: {
    width: 145,
    height: 145,
    borderRadius: 73,
    backgroundColor: '#EAF7FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 29,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#243039',
  },

  description: {
    fontSize: 15,
    color: '#8796A1',
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 15,
  },

  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 17,
  },

  phoneText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#263238',
  },

  codeContainer: {
    marginTop: 45,
    width: '100%',
    alignItems: 'center',
  },

  codeRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },

  codeBox: {
    flex: 1,
    height: 61,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#DEE6EB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  activeCodeBox: {
    borderColor: '#229ED9',
    backgroundColor: '#F2FAFD',
  },

  errorCodeBox: {
    borderColor: '#E05252',
  },

  digit: {
    fontSize: 26,
    fontWeight: '700',
    color: '#263238',
  },

  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },

  errorRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  errorText: {
    fontSize: 13,
    color: '#E05252',
  },

  loader: {
    marginTop: 20,
  },

  clearButton: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    padding: 8,
  },

  clearText: {
    color: '#229ED9',
    fontWeight: '600',
    fontSize: 14,
  },

  demoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EFF8FD',
    borderRadius: 15,
    padding: 17,
    marginTop: 38,
    width: '100%',
    gap: 11,
  },

  demoContent: {
    flex: 1,
  },

  demoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#287DA8',
  },

  demoDescription: {
    marginTop: 6,
    color: '#68899A',
    fontSize: 12,
    lineHeight: 19,
  },

  footer: {
    alignItems: 'center',
    paddingBottom: 27,
  },

  footerText: {
    fontSize: 13,
    color: '#84939E',
  },

  footerNote: {
    fontSize: 12,
    color: '#AFBBC2',
    marginTop: 5,
  },
});