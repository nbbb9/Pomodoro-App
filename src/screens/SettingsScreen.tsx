import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { themes, useTheme } from '../context/ThemeContext';

export default function SettingsScreen() {
  const { theme: currentTheme, setThemeName } = useTheme();

  return (
    <View className={`flex-1 p-6 pt-28 ${currentTheme.rootBg}`}>
      <Text className="text-white text-2xl font-bold mb-6">Theme Color</Text>
      
      <View className="flex-row flex-wrap gap-4">
        {(Object.keys(themes) as Array<keyof typeof themes>).map((key) => {
          const themeItem = themes[key];
          const isSelected = currentTheme.color === themeItem.color;

          return (
            <TouchableOpacity
              key={key}
              onPress={() => setThemeName(key)}
              className={`w-[45%] p-4 rounded-xl flex-row items-center justify-between border-2 ${currentTheme.itemBg} ${
                isSelected ? 'border-white' : 'border-transparent'
              }`}
            >
              <View className="flex-row items-center">
                <View className={`w-6 h-6 rounded-full ${themeItem.bg} mr-3`} />
                <Text className="text-white font-medium">{themeItem.name}</Text>
              </View>
              {isSelected && <Text className="text-white">✓</Text>}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}