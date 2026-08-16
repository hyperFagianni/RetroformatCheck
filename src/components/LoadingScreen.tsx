import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

interface LoadingScreenProps {
  title: string;
  subtitle?: string;
  progressText?: string;
}

export function LoadingScreen({ title, subtitle, progressText }: LoadingScreenProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#3a6df0" />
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
    backgroundColor: '#f4f5f7',
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1b1f27',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#5b6472',
    textAlign: 'center',
  },
  progress: {
    fontSize: 13,
    color: '#3a6df0',
    fontWeight: '500',
  },
});
