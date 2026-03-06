import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, TextInput, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import CircularTimer from '../components/CircularTimer';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '@react-navigation/native';

export default function HomeScreen() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const navigation = useNavigation<any>();
  
  // 프리셋 관리
  // 초 단위로 저장 (5분=300, 10분=600, 20분=1200)
  const [presets, setPresets] = useState<number[]>([300, 600, 1200]);
  const [selectedDuration, setSelectedDuration] = useState<number | undefined>(undefined);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  
  // 모달 관리
  const [modalVisible, setModalVisible] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [inputMinutes, setInputMinutes] = useState('');
  const [inputSeconds, setInputSeconds] = useState('');

  const handlePresetPress = (seconds: number) => {
    if (isTimerRunning) return;
    setSelectedDuration(seconds);
  };

  const openAddModal = () => {
    setEditingIndex(null);
    setInputMinutes('');
    setInputSeconds('');
    setModalVisible(true);
  };

  const openEditModal = (index: number, seconds: number) => {
    setEditingIndex(index);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    setInputMinutes(m.toString());
    setInputSeconds(s.toString());
    setModalVisible(true);
  };

  const savePreset = () => {
    const m = parseInt(inputMinutes) || 0;
    const s = parseInt(inputSeconds) || 0;
    const totalSeconds = m * 60 + s;

    if (totalSeconds <= 0) {
      Alert.alert(t.invalidInputTitle, t.invalidInputMessage);
      return;
    }

    if (editingIndex !== null) {
      // 수정
      const newPresets = [...presets];
      newPresets[editingIndex] = totalSeconds;
      setPresets(newPresets);
    } else {
      // 추가
      setPresets([...presets, totalSeconds]);
    }
    setModalVisible(false);
  };

  const deletePreset = () => {
    if (editingIndex !== null) {
      const newPresets = presets.filter((_, i) => i !== editingIndex);
      setPresets(newPresets);
      setModalVisible(false);
    }
  };

  return (
    <View className={`flex-1 ${theme.rootBg}`}>
      <StatusBar style="light" />
      
      {/* 헤더 */}
      <View className="flex-row justify-between items-center px-6 pt-14 pb-4">
        <View>
          <Text className="text-3xl font-bold text-white tracking-wider">
            {t.pomodoro}
          </Text>
          <Text className="text-gray-400 text-xs mt-1">
            {t.dragToSet}
          </Text>
        </View>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Settings')}
          className={`p-2 rounded-full ${theme.itemBg}`}
        >
          <Text className="text-xl">⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* 타이머 영역 */}
      <View className="items-center justify-center mt-8">
        <CircularTimer 
          size={320} 
          strokeWidth={20} 
          color={theme.color} 
          initialDuration={selectedDuration}
          buttonColor={theme.bg}
          onStatusChange={setIsTimerRunning}
        />
      </View>

      {/* 프리셋 버튼 영역 */}
      <View className="mt-auto mb-10">
        <Text className="text-gray-500 ml-6 mb-3 font-medium">{t.quickStart}</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={{ paddingHorizontal: 24, gap: 12 }}
        >
          {presets.map((seconds, index) => {
            const isSelected = selectedDuration === seconds;
            const m = Math.floor(seconds / 60);
            const s = seconds % 60;
            // 초가 0이면 '5 min', 아니면 '5:30' 형식으로 표시
            const timeText = s === 0 ? `${m}` : `${m}:${s.toString().padStart(2, '0')}`;
            const unitText = s === 0 ? t.minUnit : '';

            return (
              <TouchableOpacity
                key={index}
                onPress={() => handlePresetPress(seconds)}
                onLongPress={() => !isTimerRunning && openEditModal(index, seconds)}
                disabled={isTimerRunning}
                style={isSelected ? { borderColor: theme.color, borderWidth: 2 } : {}}
                className={`w-20 h-20 rounded-2xl items-center justify-center border border-white/10 ${theme.itemBg} ${isTimerRunning ? 'opacity-30' : ''}`}
              >
                <Text className={`text-2xl font-bold ${isSelected ? 'text-white' : 'text-gray-300'}`}>{timeText}</Text>
                {unitText !== '' && <Text className="text-gray-500 text-xs">{unitText}</Text>}
              </TouchableOpacity>
            );
          })}

          {/* 추가 버튼 */}
          <TouchableOpacity
            onPress={openAddModal}
            disabled={isTimerRunning}
            className={`w-20 h-20 rounded-2xl items-center justify-center border border-dashed border-gray-600 ${theme.itemBg} ${isTimerRunning ? 'opacity-20' : 'opacity-50'}`}
          >
            <Text className="text-gray-400 text-3xl font-light">+</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* 프리셋 추가/수정 모달 */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/70">
          <View className="bg-gray-800 p-6 rounded-2xl w-80">
            <Text className="text-white text-xl font-bold mb-4">
              {editingIndex !== null ? t.editPreset : t.addPreset}
            </Text>
            
            <View className="flex-row gap-3 mb-6">
              <View className="flex-1">
                <Text className="text-gray-400 mb-2 text-center text-sm">{t.minutesLabel}</Text>
                <TextInput
                  className="bg-gray-900 text-white p-4 rounded-xl text-xl text-center"
                  keyboardType="number-pad"
                  value={inputMinutes}
                  onChangeText={setInputMinutes}
                />
              </View>
              <View className="flex-1">
                <Text className="text-gray-400 mb-2 text-center text-sm">{t.secondsLabel}</Text>
                <TextInput
                  className="bg-gray-900 text-white p-4 rounded-xl text-xl text-center"
                  keyboardType="number-pad"
                  value={inputSeconds}
                  onChangeText={setInputSeconds}
                />
              </View>
            </View>

            <View className="flex-row gap-3">
              {editingIndex !== null && (
                <TouchableOpacity 
                  onPress={deletePreset}
                  className="flex-1 bg-red-500/20 py-3 rounded-xl items-center"
                >
                  <Text className="text-red-400 font-bold">{t.delete}</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                className="flex-1 bg-gray-700 py-3 rounded-xl items-center"
              >
                <Text className="text-white font-bold">{t.cancel}</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={savePreset}
                className={`flex-1 py-3 rounded-xl items-center ${theme.bg}`}
              >
                <Text className="text-white font-bold">{t.save}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
