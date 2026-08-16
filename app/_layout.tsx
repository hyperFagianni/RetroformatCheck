import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SyncGate } from '../src/components/SyncGate';
import { initializeSchema } from '../src/db/schema';
import { CardDatabaseSyncProvider } from '../src/hooks/CardDatabaseSyncContext';
import { SelectedFormatProvider } from '../src/hooks/SelectedFormatContext';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="retroformatcheck.db" onInit={initializeSchema}>
      <CardDatabaseSyncProvider>
        <SelectedFormatProvider>
          <View style={styles.container}>
            <StatusBar style="auto" />
            <SyncGate>
              <Stack
                screenOptions={{
                  headerStyle: { backgroundColor: '#1b1f27' },
                  headerTintColor: '#fff',
                  headerTitleStyle: { fontWeight: '600' },
                  contentStyle: { backgroundColor: '#f4f5f7' },
                }}
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="format/[formatId]/index" options={{ title: 'Format' }} />
                <Stack.Screen name="format/[formatId]/pool" options={{ title: 'Card Pool' }} />
              </Stack>
            </SyncGate>
          </View>
        </SelectedFormatProvider>
      </CardDatabaseSyncProvider>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
