import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, PanResponder, GestureResponderEvent, TouchableOpacity, Text } from 'react-native';
import Svg, { Circle, Path, G, Text as SvgText } from 'react-native-svg';
import { useLanguage } from '../context/LanguageContext';
import { useSound } from '../context/SoundContext';

interface CircularTimerProps {
  size?: number;
  strokeWidth?: number;
  color?: string;
  initialDuration?: number; // 외부에서 시간을 설정하기 위한 prop
  buttonColor?: string;
  onStatusChange?: (isActive: boolean) => void;
}

export default function CircularTimer({ 
  size = 300, 
  strokeWidth = 40, 
  color = '#f87171',
  buttonColor = 'bg-emerald-500',
  initialDuration,
  onStatusChange
}: CircularTimerProps) {
  const { t } = useLanguage();
  const { playSound, stopSound, isSoundOn, isVibrationOn, toggleSound, toggleVibration } = useSound();
  const [seconds, setSeconds] = useState(25 * 60); // 기본 25분
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [initialSeconds, setInitialSeconds] = useState(25 * 60); // 시작 시점의 총 시간

  const center = size / 2;
  const radius = (size - strokeWidth) / 2;

  useEffect(() => {
    if (initialDuration !== undefined) {
      setSeconds(initialDuration);
      setInitialSeconds(initialDuration);
      setIsActive(false);
      setIsFinished(false);
    }
  }, [initialDuration]);

  // 상태 변경 시 부모에게 알림
  useEffect(() => {
    onStatusChange?.(isActive);
  }, [isActive, onStatusChange]);

  // 타이머 로직
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);
    } else if (seconds === 0) {
      if (isActive) {
        playSound(true); // 반복 재생
        setIsFinished(true);
      }
      setIsActive(false);
    }

    return () => clearInterval(interval);
  }, [isActive, seconds, playSound]);

  // 좌표를 각도로 변환하여 시간 설정
  const handleGesture = useCallback((event: GestureResponderEvent) => {
    if (isActive) return; // 타이머 작동 중에는 시간 조절 불가
    setIsFinished(false);

    const { locationX, locationY } = event.nativeEvent;
    const x = locationX - center;
    const y = locationY - center;

    // 각도 계산 (12시 방향이 0도가 되도록 조정)
    let angle = Math.atan2(y, x) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;

    // 각도를 초 단위로 변환 (360도 = 3600초), 5초 단위로 스냅
    const totalSeconds = (angle / 360) * 3600;
    const snappedSeconds = Math.round(totalSeconds / 5) * 5;
    
    setSeconds(snappedSeconds);
    setInitialSeconds(snappedSeconds);
  }, [isActive, center]);

  const panResponder = useMemo(() => 
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isActive,
      onMoveShouldSetPanResponder: () => !isActive,
      onPanResponderGrant: handleGesture,
      onPanResponderMove: handleGesture,
    }), [isActive, handleGesture]);

  // 부채꼴 경로 생성 함수
  const getArcPath = (percent: number) => {
    const angle = percent * 360;
    const startAngle = 0;
    const endAngle = angle;

    const start = polarToCartesian(center, center, radius, endAngle);
    const end = polarToCartesian(center, center, radius, startAngle);

    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    // 12시 방향(0도)에서 시작해서 시계 방향으로 그림
    return [
      "M", center, center,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  };

  function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  }

  // 포맷팅 (MM:SS)
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View className="items-center justify-center">
      <View 
        {...panResponder.panHandlers}
        className="relative items-center justify-center"
      >
        <Svg width={size} height={size}>
          {/* 배경 원 (트랙) */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#374151" // gray-700
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          
          {/* 부채꼴 (프로그레스) */}
          {seconds > 0 && (
            <Path
              d={getArcPath(seconds / 3600)} // 60분(3600초) 기준 각도 표시
              fill={color}
              opacity={0.8}
            />
          )}

          {/* 중앙 텍스트 */}
          <SvgText
            x={center}
            y={center + 10}
            fontSize="48"
            fontWeight="bold"
            fill="white"
            textAnchor="middle"
          >
            {formatTime(seconds)}
          </SvgText>
          
          {/* 상태 텍스트 */}
          <SvgText
            x={center}
            y={center + 40}
            fontSize="16"
            fill="#9ca3af" // gray-400
            textAnchor="middle"
          >
            {isActive ? t.focus : t.setTime}
          </SvgText>
        </Svg>
      </View>

      {/* 컨트롤 버튼 */}
      <View className="mt-12 flex-row gap-6 justify-center">
        {isFinished ? (
          // 종료 상태: 종료 버튼만 표시
          <TouchableOpacity
            onPress={() => {
              stopSound();
              setSeconds(initialSeconds); // 원래 설정했던 시간으로 복귀
              setIsActive(false);
              setIsFinished(false);
            }}
            className="px-10 py-4 rounded-2xl bg-red-500"
          >
            <Text className="text-white font-bold text-lg">{t.stop}</Text>
          </TouchableOpacity>
        ) : isActive ? (
          // 작동 중: 일시정지 버튼만 표시 (중앙 정렬)
          <TouchableOpacity
            onPress={() => setIsActive(false)}
            className="px-10 py-4 rounded-2xl bg-yellow-500"
          >
            <Text className="text-white font-bold text-lg">{t.pause}</Text>
          </TouchableOpacity>
        ) : (
          // 대기/일시정지 상태: 시작 및 초기화 버튼 표시
          <>
            <TouchableOpacity
              onPress={() => {
                if (seconds > 0) setIsActive(true);
              }}
              className={`px-10 py-4 rounded-2xl ${buttonColor}`}
            >
              <Text className="text-white font-bold text-lg">{t.start}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => {
                setIsActive(false);
                setSeconds(initialSeconds); // 현재 설정된 시간으로 초기화
                setIsFinished(false);
              }}
              className="px-10 py-4 rounded-2xl bg-gray-700"
            >
              <Text className="text-white font-bold text-lg">{t.reset}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* 소리/진동 토글 버튼 */}
      <View className="flex-row gap-6 mt-8 justify-center">
        <TouchableOpacity 
          onPress={toggleSound} 
          className={`p-4 rounded-full ${isSoundOn ? 'bg-gray-700' : 'bg-gray-800 opacity-50'}`}
        >
          <Text className="text-2xl">{isSoundOn ? '🔊' : '🔇'}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={toggleVibration} 
          className={`p-4 rounded-full ${isVibrationOn ? 'bg-gray-700' : 'bg-gray-800 opacity-50'}`}
        >
          <Text className="text-2xl">{isVibrationOn ? '📳' : '📴'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
