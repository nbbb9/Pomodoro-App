import React, { useLayoutEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { themes, useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '@react-navigation/native';

const languages = [
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
];

export default function SettingsScreen() {
  const { theme: currentTheme, setThemeName } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const navigation = useNavigation();

  // 헤더 타이틀을 현재 언어에 맞게 변경
  useLayoutEffect(() => {
    navigation.setOptions({
      title: t.settings,
    });
  }, [navigation, t]);

  // 테마 키에 따른 번역된 이름 반환
  const getThemeName = (key: string) => {
    switch (key) {
      case 'default': return t.themeRed;
      case 'blue': return t.themeOcean;
      case 'green': return t.themeForest;
      case 'purple': return t.themeGrape;
      case 'orange': return t.themeSunset;
      default: return key;
    }
  };

  return (
    <View className={`flex-1 p-6 pt-28 ${currentTheme.rootBg}`}>
      <Text className="text-white text-2xl font-bold mb-6">{t.themeColor}</Text>
      
      <View className="flex-row flex-wrap gap-4 mb-10">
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
                <Text className="text-white font-medium">{getThemeName(key)}</Text>
              </View>
              {isSelected && <Text className="text-white">✓</Text>}
            </TouchableOpacity>
          );
        })}
      </View>

      <Text className="text-white text-2xl font-bold mb-6">{t.language}</Text>
      
      <View className="flex-row gap-4">
        {languages.map((lang) => {
          const isSelected = language === lang.code;
          return (
            <TouchableOpacity
              key={lang.code}
              onPress={() => setLanguage(lang.code as any)}
              className={`flex-1 p-4 rounded-xl items-center justify-center border-2 ${currentTheme.itemBg} ${
                isSelected ? 'border-white' : 'border-transparent'
              }`}
            >
              <Text className="text-3xl mb-2">{lang.flag}</Text>
              <Text className={`font-medium ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                {lang.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}