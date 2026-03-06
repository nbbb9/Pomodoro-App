import React, { createContext, useState, useContext } from 'react';

type LanguageCode = 'ko' | 'en' | 'ja';

const translations = {
  ko: {
    pomodoro: '뽀모도로',
    dragToSet: '원을 드래그하거나 프리셋을 선택하세요',
    quickStart: '빠른 시작 (분)',
    themeColor: '테마 색상',
    language: '언어',
    focus: '집중 중',
    setTime: '시간 설정',
    start: '시작',
    pause: '일시정지',
    reset: '초기화',
    editPreset: '프리셋 수정',
    addPreset: '프리셋 추가',
    delete: '삭제',
    cancel: '취소',
    save: '저장',
    minutesPlaceholder: '분 (1-60)',
    invalidInputTitle: '잘못된 입력',
    invalidInputMessage: '올바른 시간을 입력해주세요.',
    minutesLabel: '분',
    secondsLabel: '초',
    minUnit: '분',
    secUnit: '초',
    stop: '종료',
    settings: '설정',
    themeRed: '기본',
    themeOcean: '바다',
    themeForest: '숲',
    themeGrape: '포도',
    themeSunset: '일몰',
  },
  en: {
    pomodoro: 'POMODORO',
    dragToSet: 'Drag circle or select preset',
    quickStart: 'QUICK START (MIN)',
    themeColor: 'Theme Color',
    language: 'Language',
    focus: 'FOCUS',
    setTime: 'SET TIME',
    start: 'START',
    pause: 'PAUSE',
    reset: 'RESET',
    editPreset: 'Edit Preset',
    addPreset: 'Add Preset',
    delete: 'Delete',
    cancel: 'Cancel',
    save: 'Save',
    minutesPlaceholder: 'Minutes (1-60)',
    invalidInputTitle: 'Invalid Input',
    invalidInputMessage: 'Please enter a valid time.',
    minutesLabel: 'Min',
    secondsLabel: 'Sec',
    minUnit: 'min',
    secUnit: 'sec',
    stop: 'STOP',
    settings: 'Settings',
    themeRed: 'Red',
    themeOcean: 'Ocean',
    themeForest: 'Forest',
    themeGrape: 'Grape',
    themeSunset: 'Sunset',
  },
  ja: {
    pomodoro: 'ポモドーロ',
    dragToSet: '円をドラッグするかプリセットを選択',
    quickStart: 'クイックスタート (分)',
    themeColor: 'テーマカラー',
    language: '言語',
    focus: '集中',
    setTime: '時間設定',
    start: '開始',
    pause: '一時停止',
    reset: 'リセット',
    editPreset: 'プリセット編集',
    addPreset: 'プリセット追加',
    delete: '削除',
    cancel: 'キャンセル',
    save: '保存',
    minutesPlaceholder: '分 (1-60)',
    invalidInputTitle: '無効な入力',
    invalidInputMessage: '正しい時間を入力してください。',
    minutesLabel: '分',
    secondsLabel: '秒',
    minUnit: '分',
    secUnit: '秒',
    stop: '終了',
    settings: '設定',
    themeRed: 'レッド',
    themeOcean: 'オーシャン',
    themeForest: 'フォレスト',
    themeGrape: 'グレープ',
    themeSunset: 'サンセット',
  },
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: typeof translations['en'];
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'ko',
  setLanguage: () => {},
  t: translations.ko,
});

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<LanguageCode>('ko');

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);