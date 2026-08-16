import { StyleSheet, Text, View } from 'react-native';
import { getStatusPresentation, type DisplayStatus } from '../logic/presentation';

interface StatusPillProps {
  status: DisplayStatus;
}

export function StatusPill({ status }: StatusPillProps) {
  const { label, color, backgroundColor } = getStatusPresentation(status);
  return (
    <View style={[styles.pill, { backgroundColor }]}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});
