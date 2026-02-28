import './global.css';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-gray-900">
      <Text className="text-3xl font-bold text-white">
        Pomodoro Timer
      </Text>
      <Text className="mt-4 text-lg text-gray-400">
        Setup Complete! 🚀
      </Text>
      <StatusBar style="light" />
    </View>
  );
}
