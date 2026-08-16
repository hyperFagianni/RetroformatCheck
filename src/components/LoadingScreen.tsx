import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/tokens';

interface LoadingScreenProps {
  title: string;
  subtitle?: string;
  progressText?: string;
}

export function LoadingScreen({ title, subtitle, progressText }: LoadingScreenProps) {
  return (
    <View style={styles.container}>
      <Image source={require('../../assets/logo-small.png')} style={styles.logo} />
      <ActivityIndicator size="large" color={colors.gold400} />
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {progressText ? <Text style={styles.progress}>{progressText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navy900,
    padding: 24,
    gap: 14,
  },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 20,
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gold100,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#b7c0d6',
    textAlign: 'center',
  },
  progress: {
    fontSize: 13,
    color: colors.gold400,
    fontWeight: '600',
  },
});
