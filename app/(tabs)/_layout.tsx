import { useRouter } from 'expo-router';
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View, type ColorValue } from 'react-native';
import { Logo } from '../../src/components/Logo';
import { colors, fonts } from '../../src/theme/tokens';

function TabIcon({ symbol, color }: { symbol: string; color: ColorValue }) {
  return <Text style={{ fontSize: 20, color }}>{symbol}</Text>;
}

function InfoButton() {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push('/info')}
      style={styles.infoButton}
      hitSlop={10}
      accessibilityLabel="Come funziona l'app"
      accessibilityRole="button"
    >
      <Text style={styles.infoButtonText}>i</Text>
    </Pressable>
  );
}

function HomeHeaderTitle() {
  return (
    <View style={styles.homeTitleRow}>
      <Logo size={30} />
      <Text style={styles.homeTitleText}>RetroFormatCheck</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.navy900 },
        headerTintColor: colors.gold400,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
        headerShadowVisible: false,
        headerRight: () => <InfoButton />,
        tabBarActiveTintColor: colors.gold500,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Format',
          headerTitle: () => <HomeHeaderTitle />,
          tabBarIcon: ({ color }) => <TabIcon symbol="🗂️" color={color} />,
        }}
      />
      <Tabs.Screen
        name="check"
        options={{
          title: 'Verifica',
          headerTitle: 'Verifica legalità',
          tabBarIcon: ({ color }) => <TabIcon symbol="✅" color={color} />,
        }}
      />
      <Tabs.Screen
        name="compare"
        options={{
          title: 'Confronto',
          headerTitle: 'Confronto tra format',
          tabBarIcon: ({ color }) => <TabIcon symbol="⚖️" color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.borderGold,
    borderTopWidth: 1,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  infoButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.gold400,
  },
  infoButtonText: {
    color: colors.gold400,
    fontFamily: fonts.display,
    fontSize: 15,
    lineHeight: 18,
  },
  homeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  homeTitleText: {
    color: colors.gold400,
    fontFamily: fonts.display,
    fontSize: 17,
  },
});
