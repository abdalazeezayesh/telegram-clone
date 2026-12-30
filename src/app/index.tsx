
import { useEffect } from 'react';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

const SESSION_KEY = '@telegram_1822_logged_in';

export default function WelcomeScreen() {

  // Check if the user has already logged in
  useEffect(() => {
    let isMounted = true;

    async function checkSavedSession() {
      try {
        const savedSession = await AsyncStorage.getItem(
          SESSION_KEY
        );

        if (isMounted && savedSession === 'true') {
          router.replace('/inbox');
        }
      } catch (error) {
        console.warn(
          'Failed to check login session:',
          error
        );
      }
    }

    checkSavedSession();

    return () => {
      isMounted = false;
    };
  }, []);

  function handleStart() {
    router.push('/number-entry');
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >
      <StatusBar barStyle="dark-content" />

      {/* Main Content */}
      <View style={styles.mainContent}>

        {/* Telegram Logo */}
        <View style={styles.logoArea}>
          <View style={styles.outerCircle}>
            <View style={styles.innerCircle}>
              <Ionicons
                name="paper-plane"
                size={75}
                color="#FFFFFF"
                style={styles.planeIcon}
              />
            </View>
          </View>
        </View>

        {/* Application Name */}
        <Text style={styles.title}>
          Telegram
        </Text>

        {/* Description */}
        <Text style={styles.description}>
          The world's fastest messaging app.
          {'\n'}
          It is free and secure.
        </Text>

        {/* Features */}
        <View style={styles.featuresRow}>
          <View style={styles.feature}>
            <Ionicons
              name="flash-outline"
              size={21}
              color="#229ED9"
            />
            <Text style={styles.featureText}>
              Fast
            </Text>
          </View>

          <View style={styles.featureDivider} />

          <View style={styles.feature}>
            <Ionicons
              name="shield-checkmark-outline"
              size={21}
              color="#229ED9"
            />
            <Text style={styles.featureText}>
              Secure
            </Text>
          </View>

          <View style={styles.featureDivider} />

          <View style={styles.feature}>
            <Ionicons
              name="chatbubbles-outline"
              size={21}
              color="#229ED9"
            />
            <Text style={styles.featureText}>
              Simple
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
        <Pressable
          style={({ pressed }) => [
            styles.startButton,
            pressed && styles.pressedButton,
          ]}
          onPress={handleStart}
          accessibilityRole="button"
          accessibilityLabel="Start Messaging"
        >
          <Text style={styles.buttonText}>
            Start Messaging
          </Text>

          <Ionicons
            name="arrow-forward"
            size={21}
            color="#FFFFFF"
          />
        </Pressable>

        <Text style={styles.footerText}>
          Telegram UI Prototype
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

  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  logoArea: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },

  outerCircle: {
    width: 194,
    height: 194,
    borderRadius: 97,
    backgroundColor: '#EAF6FC',
    justifyContent: 'center',
    alignItems: 'center',
  },

  innerCircle: {
    width: 155,
    height: 155,
    borderRadius: 78,
    backgroundColor: '#229ED9',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#229ED9',
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 6,
    },
  },

  planeIcon: {
    marginLeft: -5,
    marginTop: 5,
  },

  title: {
    color: '#1F2933',
    fontSize: 37,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  description: {
    color: '#7F8C96',
    fontSize: 16,
    lineHeight: 25,
    textAlign: 'center',
    marginTop: 16,
  },

  featuresRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F9FC',
    borderRadius: 18,
    paddingVertical: 15,
    paddingHorizontal: 19,
    marginTop: 33,
  },

  feature: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: 65,
  },

  featureText: {
    color: '#607D8B',
    fontSize: 12,
    fontWeight: '600',
  },

  featureDivider: {
    height: 30,
    width: 1,
    backgroundColor: '#D9E8F1',
    marginHorizontal: 15,
  },

  bottomSection: {
    paddingHorizontal: 26,
    paddingBottom: 27,
    gap: 18,
    alignItems: 'center',
  },

  startButton: {
    backgroundColor: '#229ED9',
    width: '100%',
    height: 57,
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 13,
    elevation: 3,
  },

  pressedButton: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  footerText: {
    color: '#B0BCC5',
    fontSize: 12,
    letterSpacing: 0.4,
  },
});
