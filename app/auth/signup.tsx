import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ViewStyle,
    TextStyle,
} from 'react-native';
import { Colors, Components, Spacing, Typography } from '../../constants/theme';
import { signUp } from '../../lib/auth';

const SignupScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const router = useRouter();

  const handleSignup = async () => {
    if (!email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signUp(email, password);
      Alert.alert(
        'Success',
        'Account created successfully! You can now sign in.',
        [{ text: 'OK', onPress: () => router.replace('/auth/login') }]
      );
    } catch (err: any) {
      console.error('Signup error:', err);
      let message = 'Signup failed. Please try again.';
      
      switch (err.code) {
        case 'auth/email-already-in-use':
          message = 'This email is already registered. Please try logging in.';
          break;
        case 'auth/invalid-email':
          message = 'Please enter a valid email address';
          break;
        case 'auth/weak-password':
          message = 'Password must be at least 8 characters long';
          break;
        case 'auth/network-request-failed':
          message = 'No internet connection. Please check your network.';
          break;
        default:
          message = 'Signup failed. Please try again.';
      }
      
      setError(message);
    } finally {
      setLoading(false);
    }
  };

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
          <Text style={styles.formTitle}>Create Account</Text>
          <Text style={styles.formSubtitle}>Join our coffee community</Text>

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

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                placeholder="••••••••"
                placeholderTextColor={Colors.taupe}
              />
              <TouchableOpacity
                style={styles.showPasswordButton}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                accessibilityLabel={showConfirmPassword ? "Hide password" : "Show password"}
              >
                <Text style={styles.showPasswordText}>
                  {showConfirmPassword ? "HIDE" : "SHOW"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={Components.button.primary} onPress={handleSignup} disabled={loading}>
            <Text style={Components.button.text}>
              {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
            </Text>
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={Components.button.secondary}
            onPress={() => router.push('/auth/login')}
          >
            <Text style={[Components.button.text, { color: Colors.espresso }]}>
              ALREADY HAVE AN ACCOUNT?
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
  label: {
    ...Typography.labelMedium,
    marginBottom: Spacing.xs,
  } as TextStyle,
  input: {
    ...Components.input,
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
});

export default SignupScreen;