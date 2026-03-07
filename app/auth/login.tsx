import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import { logIn, resetPassword } from '../../lib/auth';
import { Colors, Typography, Spacing, Components } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const router = useRouter();
  const { loading: authLoading } = useAuth();

  const handleForgotPassword = () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address first');
      return;
    }

    Alert.alert(
      'Reset Password',
      `Send password reset email to ${email}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send',
          onPress: async () => {
            try {
              await resetPassword(email);
              Alert.alert('Success', 'Password reset email sent! Check your inbox.');
            } catch (err: any) {
              Alert.alert('Error', 'Failed to send reset email. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await logIn(email, password);
      router.replace('/(tabs)'); // ✅ go to home immediately
    } catch (err: any) {
      console.error('Login error:', err);
      let message = 'Login failed. Please try again.';

      switch (err.code) {
        case 'auth/user-not-found':
          message = 'No account found with that email address.';
          break;
        case 'auth/wrong-password':
          message = 'Incorrect password. Please try again.';
          break;
        case 'auth/invalid-email':
          message = 'Please enter a valid email address';
          break;
        case 'auth/network-request-failed':
          message = 'No internet connection. Please check your network.';
          break;
        case 'auth/too-many-requests':
          message = 'Too many attempts. Please wait and try again.';
          break;
        case 'auth/invalid-credential':
          message = 'Wrong email or password. Please try again.';
          break;
        default:
          message = 'Login failed. Please check your credentials.';
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>☕</Text>
          <Text style={styles.title}>CafeFinder</Text>
          <Text style={styles.subtitle}>Est. 1994</Text>
        </View>

        {/* Ornament Divider */}
        <View style={styles.ornamentDivider} />

        {/* Form */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Welcome Back</Text>
          <Text style={styles.formSubtitle}>Sign in to your account</Text>

          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="your@email.com"
              placeholderTextColor={Colors.taupe}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="••••••••"
                placeholderTextColor={Colors.taupe}
              />
              <TouchableOpacity
                style={styles.showPasswordButton}
                onPress={() => setShowPassword(!showPassword)}
                accessibilityLabel={showPassword ? "Hide password" : "Show password"}
              >
                <Text style={styles.showPasswordText}>
                  {showPassword ? "HIDE" : "SHOW"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={Components.button.primary} onPress={handleLogin} disabled={loading}>
            <Text style={Components.button.text}>
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkButton} onPress={handleForgotPassword}>
            <Text style={styles.linkText}>Forgot your password?</Text>
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={Components.button.secondary}
            onPress={() => router.push('/auth/signup')}
          >
            <Text style={[Components.button.text, { color: Colors.espresso }]}>
              CREATE NEW ACCOUNT
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer Quote */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Good design, like good coffee, is best experienced slowly.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.parchment,
  } as ViewStyle,
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: Spacing.lg,
  } as ViewStyle,
  header: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  } as ViewStyle,
  logo: {
    fontSize: 48,
    color: Colors.espresso,
    marginBottom: Spacing.sm,
  } as TextStyle,
  title: {
    ...Typography.displayLarge,
    textAlign: 'center' as const,
  } as TextStyle,
  subtitle: {
    ...Typography.metaLarge,
    textAlign: 'center' as const,
    marginTop: Spacing.xs,
  } as TextStyle,
  ornamentDivider: {
    height: 2,
    backgroundColor: Colors.mustard,
    marginVertical: Spacing.lg,
    marginHorizontal: Spacing.xl,
  } as ViewStyle,
  formContainer: {
    ...Components.card,
    marginBottom: Spacing.lg,
  } as ViewStyle,
  formTitle: {
    ...Typography.displaySmall,
    marginBottom: Spacing.sm,
  } as TextStyle,
  formSubtitle: {
    ...Typography.bodyMedium,
    color: Colors.taupe,
    marginBottom: Spacing.lg,
  } as TextStyle,
  errorContainer: {
    ...Components.badge.closed,
    marginBottom: Spacing.md,
  } as ViewStyle,
  errorText: {
    ...Components.badge.text,
  } as TextStyle,
  inputContainer: {
    marginBottom: Spacing.md,
  } as ViewStyle,
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  } as ViewStyle,
  showPasswordButton: {
    position: 'absolute',
    right: 12,
    padding: 8,
  } as ViewStyle,
  showPasswordText: {
    ...Typography.labelSmall,
    color: Colors.brickRed,
    fontWeight: 'bold' as const,
  } as TextStyle,
  label: {
    ...Typography.labelMedium,
    marginBottom: Spacing.xs,
  } as TextStyle,
  input: {
    ...Components.input,
  } as TextStyle,
  linkButton: {
    marginTop: Spacing.sm,
    alignItems: 'center',
  } as ViewStyle,
  linkText: {
    ...Typography.labelMedium,
    color: Colors.brickRed,
    textDecorationLine: 'underline',
  } as TextStyle,
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.lg,
  } as ViewStyle,
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.taupe,
  } as ViewStyle,
  dividerText: {
    ...Typography.labelSmall,
    color: Colors.taupe,
    marginHorizontal: Spacing.md,
  } as TextStyle,
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  } as ViewStyle,
  footerText: {
    ...Typography.metaMedium,
    fontStyle: 'italic',
    textAlign: 'center' as const,
    color: Colors.taupe,
  } as TextStyle,
  loadingText: {
    ...Typography.bodyLarge,
    textAlign: 'center' as const,
    marginTop: Spacing.xl,
  } as TextStyle,
});

export default LoginScreen;