import React, { createContext, useState, useContext, useEffect } from 'react';
import { Vibration } from 'react-native';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

// [중요] 나중에 파일을 assets 폴더에 넣으신 후, 아래 주석을 해제하고 기존 soundFiles를 지우세요.
/*
const soundFiles = {
  bell: require('../../assets/bell.mp3'),
  digital: require('../../assets/digital.mp3'),
  nature: require('../../assets/nature.mp3'),
};
*/

// 현재는 테스트를 위해 임시 URL을 사용합니다.
const soundFiles = {
  bell: 'https://raw.githubusercontent.com/freeCodeCamp/cdn/master/build/testable-projects-fcc/audio/BeepSound.wav',
  digital: 'https://raw.githubusercontent.com/freeCodeCamp/cdn/master/build/testable-projects-fcc/audio/BeepSound.wav',
  nature: 'https://raw.githubusercontent.com/freeCodeCamp/cdn/master/build/testable-projects-fcc/audio/BeepSound.wav',
};

export type SoundType = keyof typeof soundFiles;

interface SoundContextType {
  soundType: SoundType;
  setSoundType: (type: SoundType) => void;
  playSound: (loop?: boolean) => Promise<void>;
  stopSound: () => Promise<void>;
  isSoundOn: boolean;
  isVibrationOn: boolean;
  toggleSound: () => void;
  toggleVibration: () => void;
}

const SoundContext = createContext<SoundContextType>({
  soundType: 'bell',
  setSoundType: () => {},
  playSound: async () => {},
  stopSound: async () => {},
  isSoundOn: true,
  isVibrationOn: true,
  toggleSound: () => {},
  toggleVibration: () => {},
});

export const SoundProvider = ({ children }: { children: React.ReactNode }) => {
  const [soundType, setSoundType] = useState<SoundType>('bell');
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [isVibrationOn, setIsVibrationOn] = useState(true);

  useEffect(() => {
    const loadSound = async () => {
      try {
        const savedSound = await AsyncStorage.getItem('userSound');
        if (savedSound && soundFiles[savedSound as SoundType]) {
          setSoundType(savedSound as SoundType);
        }

        const savedSoundOn = await AsyncStorage.getItem('isSoundOn');
        if (savedSoundOn !== null) setIsSoundOn(JSON.parse(savedSoundOn));

        const savedVibOn = await AsyncStorage.getItem('isVibrationOn');
        if (savedVibOn !== null) setIsVibrationOn(JSON.parse(savedVibOn));
      } catch (e) {}
    };
    loadSound();
  }, []);

  const changeSoundType = async (type: SoundType) => {
    setSoundType(type);
    try {
      await AsyncStorage.setItem('userSound', type);
    } catch (e) {}
  };

  const toggleSound = async () => {
    const newValue = !isSoundOn;
    setIsSoundOn(newValue);
    try {
      await AsyncStorage.setItem('isSoundOn', JSON.stringify(newValue));
    } catch (e) {}
  };

  const toggleVibration = async () => {
    const newValue = !isVibrationOn;
    setIsVibrationOn(newValue);
    try {
      await AsyncStorage.setItem('isVibrationOn', JSON.stringify(newValue));
    } catch (e) {}
  };

  // 사운드 리소스 정리
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const stopSound = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
    }
    Vibration.cancel();
  };

  const playSound = async (loop = false) => {
    try {
      // 기존 사운드가 있다면 정리
      if (sound) {
        await sound.unloadAsync();
      }

      if (isSoundOn) {
        // 오디오 모드 설정 (iOS 무음 모드에서도 소리 나게 함)
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });

        // 사운드 로드 및 재생
        // URL 문자열이면 { uri: ... } 형태로, 로컬 파일(require)이면 그대로 사용
        const source = typeof soundFiles[soundType] === 'string'
          ? { uri: soundFiles[soundType] as string }
          : soundFiles[soundType];

        const { sound: newSound } = await Audio.Sound.createAsync(
          source,
          { shouldPlay: true, isLooping: loop } // 로드 즉시 재생 및 반복 설정
        );
        
        setSound(newSound);
      }

      if (loop && isVibrationOn) {
        // 0ms 대기, 1000ms 진동, 1000ms 대기 패턴으로 반복 (Android)
        Vibration.vibrate([0, 1000, 1000], true);
      }
    } catch (error) {
      console.log('Error playing sound:', error);
    }
  };

  return (
    <SoundContext.Provider value={{ 
      soundType, 
      setSoundType: changeSoundType, 
      playSound, 
      stopSound,
      isSoundOn,
      isVibrationOn,
      toggleSound,
      toggleVibration
    }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => useContext(SoundContext);