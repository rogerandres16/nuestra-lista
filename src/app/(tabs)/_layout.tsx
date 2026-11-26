import { Tabs } from 'expo-router/tabs';

import { NavBar } from '@/components/NavBar';
import { useAuth } from '@/features/auth/AuthProvider';
import { useRealtimeSync } from '@/features/realtime';
import { useLayout } from '@/theme/layout';
import { colors } from '@/theme/tokens';

export default function TabsLayout() {
  const { space } = useAuth();
  const { isDesktop } = useLayout();
  useRealtimeSync(space?.id);

  return (
    <Tabs
      tabBar={(props) => <NavBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarPosition: isDesktop ? 'left' : 'bottom',
        sceneStyle: { backgroundColor: colors.bgCanvas },
      }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="regalos" />
      <Tabs.Screen name="gustos" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}
