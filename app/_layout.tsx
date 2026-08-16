import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { LoadingScreen } from '../src/components/LoadingScreen';
import { SyncGate } from '../src/components/SyncGate';
import { initializeSchema } from '../src/db/schema';
import { CardDatabaseSyncProvider } from '../src/hooks/CardDatabaseSyncContext';
import { SelectedFormatProvider } from '../src/hooks/SelectedFormatContext';
import { colors, fonts, REQUIRED_FONTS } from '../src/theme/tokens';

export default function RootLayout() {
  const [fontsLoaded] = useFonts(REQUIRED_FONTS);

  if (!fontsLoaded) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <LoadingScreen title="Caricamento..." />
      </View>
    );
  }

  return (
    <SQLiteProvider databaseName="retroformatcheck.db" onInit={initializeSchema}>
      <CardDatabaseSyncProvider>
        <SelectedFormatProvider>
          <View style={styles.container}>
            <StatusBar style="light" />
            <SyncGate>
              <Stack
                screenOptions={{
                  headerStyle: { backgroundColor: colors.navy900 },
                  headerTintColor: colors.gold400,
                  headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
                  contentStyle: { backgroundColor: colors.cream },
                }}
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="format/[formatId]/index" options={{ title: 'Format' }} />
                <Stack.Screen name="format/[formatId]/pool" options={{ title: 'Card Pool' }} />
                <Stack.Screen
                  name="info"
                  options={{ title: 'Come funziona', presentation: 'modal' }}
                />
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
    backgroundColor: colors.navy900,
  },
});
