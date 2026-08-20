import { useEffect, useRef } from 'react';

interface VoiceFeedbackProps {
  message: string;
  shouldSpeak: boolean;
}

export function VoiceFeedback({ message, shouldSpeak }: VoiceFeedbackProps) {
  const lastMessageRef = useRef<string>('');

  useEffect(() => {
    if (!shouldSpeak || !message || message === lastMessageRef.current) return;

    if ('speechSynthesis' in window) {
      // 기존 음성 중지
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = 'ko-KR';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      window.speechSynthesis.speak(utterance);
      lastMessageRef.current = message;
    }

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [message, shouldSpeak]);

  return null;
}
