import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import OnboardingScreen from '../screens/OnboardingScreen';
import PinSetupScreen from '../screens/PinSetupScreen';
import PinEntryScreen from '../screens/PinEntryScreen';
import VaultScreen from '../screens/VaultScreen';
import FolderContentScreen from '../screens/FolderContentScreen';
import NewFolderScreen from '../screens/NewFolderScreen';
import EditFolderScreen from '../screens/EditFolderScreen';
import AddCardScreen from '../screens/AddCardScreen';
import AddDocumentScreen from '../screens/AddDocumentScreen';
import AddCustomFieldScreen from '../screens/AddCustomFieldScreen';
import EditItemScreen from '../screens/EditItemScreen';
import ViewCardScreen from '../screens/ViewCardScreen';
import ViewDocumentScreen from '../screens/ViewDocumentScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SearchScreen from '../screens/SearchScreen';

import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerShown: false,
  cardStyle: { backgroundColor: colors.background },
  gestureEnabled: true,
};

function VaultNavigator() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="VaultHome" component={VaultScreen} />
      <Stack.Screen name="FolderContent" component={FolderContentScreen} />
      <Stack.Screen name="NewFolder" component={NewFolderScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="EditFolder" component={EditFolderScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="AddCard" component={AddCardScreen} />
      <Stack.Screen name="AddDocument" component={AddDocumentScreen} />
      <Stack.Screen
        name="AddCustomField"
        component={AddCustomFieldScreen}
        options={{
          presentation: 'transparentModal',
          cardStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Stack.Screen name="EditItem" component={EditItemScreen} />
      <Stack.Screen name="ViewCard" component={ViewCardScreen} />
      <Stack.Screen name="ViewDocument" component={ViewDocumentScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
    </Stack.Navigator>
  );
}

function BottomTab() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onPrimaryContainer,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color }) => {
          const icons = {
            Vault: focused ? 'lock' : 'lock-outline',
            Settings: 'settings',
          };
          return <MaterialIcons name={icons[route.name]} size={22} color={color} />;
        },
        tabBarItemStyle: styles.tabItem,
      })}
    >
      <Tab.Screen name="Vault" component={VaultNavigator} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ initialRouteName }) {
  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={screenOptions}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="PinSetup" component={PinSetupScreen} />
      <Stack.Screen name="PinEntry" component={PinEntryScreen} />
      <Stack.Screen name="Main" component={BottomTab} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant + '25',
    height: 64,
    paddingBottom: 8,
    paddingTop: 8,
    elevation: 0,
  },
  tabLabel: {
    ...textStyles.labelSmall,
    fontSize: 10,
    marginTop: 2,
  },
  tabItem: {
    borderRadius: 12,
    marginHorizontal: 12,
  },
});
