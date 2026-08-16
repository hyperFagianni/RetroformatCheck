import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';

function TabIcon({ symbol, color }: { symbol: string; color: ColorValue }) {
  return <Text style={{ fontSize: 20, color }}>{symbol}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#1b1f27' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '600' },
        tabBarActiveTintColor: '#3a6df0',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Format',
          headerTitle: 'RetroFormatCheck',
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
