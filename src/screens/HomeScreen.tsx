import React from 'react';
import { View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import CircularTimer from '../components/CircularTimer';

export default function HomeScreen() {
  return (
    <View className="flex-1 bg-gray-900 items-center justify-center p-4">
      <StatusBar style="light" />
      
      <View className="mb-10 items-center">
        <Text className="text-4xl font-bold text-white tracking-wider">
          POMODORO
        </Text>
        <Text className="text-gray-400 mt-2">
          Drag the circle to set time
        </Text>
      </View>

      <CircularTimer size={320} strokeWidth={20} />
    </View>
  );
}
