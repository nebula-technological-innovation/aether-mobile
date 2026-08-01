import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';

import { ChatScreen } from './src/screens/ChatScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { SSHScreen } from './src/screens/SSHScreen';
import { TerminalScreen } from './src/screens/TerminalScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = { Dashboard: '◉', Terminal: '▸', Chat: '💬', SSH: '🔐' };
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{icons[label] || '●'}</Text>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused }) => <TabIcon label={route.name} focused={focused} />,
          tabBarStyle: { backgroundColor: '#161b22', borderTopColor: '#30363d', borderTopWidth: 1 },
          tabBarActiveTintColor: '#58a6ff',
          tabBarInactiveTintColor: '#8b949e',
          headerStyle: { backgroundColor: '#161b22' },
          headerTintColor: '#c9d1d9',
          headerTitleStyle: { fontWeight: '600' },
        })}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Terminal" component={TerminalScreen} />
        <Tab.Screen name="Chat" component={ChatScreen} />
        <Tab.Screen name="SSH" component={SSHScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
