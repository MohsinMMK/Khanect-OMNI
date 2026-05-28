import { useState, useCallback, useRef } from 'react';
import * as Haptics from 'expo-haptics';

export type EmergencyState = 'idle' | 'long_pressing' | 'triggered';
export type EscalationReason = 
  | 'p0_emergency' 
  | 'frustration' 
  | 'low_confidence' 
  | 'safety_ambiguity' 
  | 'manual_request';

export interface EscalationData {
  type: 'emergency' | 'escalation';
  reason: EscalationReason;
  keyword?: string;
  timestamp: string;
}

interface UseEmergencyReturn {
  emergencyState: EmergencyState;
  escalationData: EscalationData | null;
  progress: number; // 0-1 for long press
  handleLongPressStart: () => void;
  handleLongPressEnd: () => void;
  triggerEmergency: () => void;
  handleEscalationMessage: (data: EscalationData) => void;
  resetEmergency: () => void;
}

const LONG_PRESS_DURATION = 2000; // 2 seconds
const HAPTIC_INTERVALS = [500, 1500, 2000]; // ms

export function useEmergency(): UseEmergencyReturn {
  const [emergencyState, setEmergencyState] = useState<EmergencyState>('idle');
  const [escalationData, setEscalationData] = useState<EscalationData | null>(null);
  const [progress, setProgress] = useState(0);
  
  const pressStartTime = useRef<number>(0);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const hapticTimeouts = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
      progressInterval.current = null;
    }
    hapticTimeouts.current.forEach(clearTimeout);
    hapticTimeouts.current = [];
  }, []);

  const handleLongPressStart = useCallback(() => {
    setEmergencyState('long_pressing');
    pressStartTime.current = Date.now();
    setProgress(0);
    
    // Start progress animation
    progressInterval.current = setInterval(() => {
      const elapsed = Date.now() - pressStartTime.current;
      const newProgress = Math.min(elapsed / LONG_PRESS_DURATION, 1);
      setProgress(newProgress);
      
      if (newProgress >= 1) {
        // Trigger emergency when progress completes
        clearTimers();
        setEmergencyState('triggered');
        setProgress(1);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        
        setEscalationData({
          type: 'emergency',
          reason: 'p0_emergency',
          timestamp: new Date().toISOString(),
        });
      }
    }, 50);
    
    // Schedule haptic feedback
    HAPTIC_INTERVALS.forEach(interval => {
      const timeout = setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }, interval);
      hapticTimeouts.current.push(timeout);
    });
  }, [clearTimers]);

  const handleLongPressEnd = useCallback(() => {
    clearTimers();
    if (progress < 1) {
      // Released before completion - cancel
      setEmergencyState('idle');
      setProgress(0);
    }
  }, [progress, clearTimers]);

  const triggerEmergency = useCallback(() => {
    clearTimers();
    setEmergencyState('triggered');
    setProgress(1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    
    setEscalationData({
      type: 'emergency',
      reason: 'p0_emergency',
      timestamp: new Date().toISOString(),
    });
  }, [clearTimers]);

  const handleEscalationMessage = useCallback((data: EscalationData) => {
    setEscalationData(data);
    if (data.type === 'emergency') {
      setEmergencyState('triggered');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, []);

  const resetEmergency = useCallback(() => {
    setEmergencyState('idle');
    setEscalationData(null);
    setProgress(0);
    clearTimers();
  }, [clearTimers]);

  return {
    emergencyState,
    escalationData,
    progress,
    handleLongPressStart,
    handleLongPressEnd,
    triggerEmergency,
    handleEscalationMessage,
    resetEmergency,
  };
}
