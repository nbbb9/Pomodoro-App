import './global.css';
import React from 'react';
import { LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { ThemeProvider } from './src/context/ThemeContext';
import { LanguageProvider } from './src/context/LanguageContext';
import { SoundProvider } from './src/context/SoundContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// 개발 중 불필요한 경고 메시지 무시
LogBox.ignoreLogs([
  'Expo AV has been deprecated',
  'SafeAreaView has been deprecated',
]);

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SoundProvider>
          <SafeAreaProvider>
            <NavigationContainer>
              <Stack.Navigator screenOptions={{ 
                headerShown: false,
              }}>
                <Stack.Screen name="Home" component={HomeScreen} />
                <Stack.Screen 
                  name="Settings" 
                  component={SettingsScreen} 
                  options={{ headerShown: true, headerStyle: { backgroundColor: 'transparent' }, headerTransparent: true, headerTintColor: '#fff' }}
                />
              </Stack.Navigator>
            </NavigationContainer>
          </SafeAreaProvider>
        </SoundProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
