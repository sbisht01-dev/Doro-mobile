// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Theme } from '../constants/themes'; // Adjust path if necessary

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Theme.colors.background,
          borderTopWidth: 0,
          elevation: 0,
        },
        tabBarActiveTintColor: Theme.colors.primary,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Focus',
        }}
      />
      {/* If you have a two.tsx or history.tsx file, define it here */}
    </Tabs>
  );
}