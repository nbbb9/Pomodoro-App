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
  const [presets, setPresets] = useState<number[]>([5, 10, 20]);
  const [selectedDuration, setSelectedDuration] = useState<number | undefined>(undefined);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  
  // 모달 관리
  const [modalVisible, setModalVisible] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [inputText, setInputText] = useState('');

  const handlePresetPress = (minutes: number) => {
    if (isTimerRunning) return;
    setSelectedDuration(minutes * 60);
    // 리렌더링을 위해 잠시 undefined로 설정했다가 값을 넣는 트릭이 필요할 수 있으나,
    // 여기서는 CircularTimer의 useEffect가 값 변경을 감지하므로 바로 설정합니다.
    // 만약 같은 값을 다시 눌렀을 때 리셋하고 싶다면 키를 변경하는 방식을 쓸 수도 있습니다.
  };

  const openAddModal = () => {
    setEditingIndex(null);
    setInputText('');
    setModalVisible(true);
  };

  const openEditModal = (index: number, minutes: number) => {
    setEditingIndex(index);
    setInputText(minutes.toString());
    setModalVisible(true);
  };

  const savePreset = () => {
    const minutes = parseInt(inputText);
    if (isNaN(minutes) || minutes <= 0 || minutes > 60) {
      Alert.alert(t.invalidInputTitle, t.invalidInputMessage);
      return;
    }

    if (editingIndex !== null) {
      // 수정
      const newPresets = [...presets];
      newPresets[editingIndex] = minutes;
      setPresets(newPresets);
    } else {
      // 추가
      setPresets([...presets, minutes]);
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
          {presets.map((min, index) => {
            const isSelected = selectedDuration === min * 60;
            return (
              <TouchableOpacity
                key={index}
                onPress={() => handlePresetPress(min)}
                onLongPress={() => !isTimerRunning && openEditModal(index, min)}
                disabled={isTimerRunning}
                style={isSelected ? { borderColor: theme.color, borderWidth: 2 } : {}}
                className={`w-20 h-20 rounded-2xl items-center justify-center border border-white/10 ${theme.itemBg} ${isTimerRunning ? 'opacity-30' : ''}`}
              >
                <Text className={`text-2xl font-bold ${isSelected ? 'text-white' : 'text-gray-300'}`}>{min}</Text>
                <Text className="text-gray-500 text-xs">min</Text>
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
            
            <TextInput
              className="bg-gray-900 text-white p-4 rounded-xl text-xl mb-4 text-center"
              keyboardType="number-pad"
              value={inputText}
              onChangeText={setInputText}
              placeholder={t.minutesPlaceholder}
              placeholderTextColor="#6b7280"
              maxLength={2}
            />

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
