import { useEffect, useRef, useState } from 'react';
import { usePoseDetection } from '../hooks/usePoseDetection';
import { PoseOverlay } from './PoseOverlay';
import { VoiceFeedback } from './VoiceFeedback';
import { calculateKneeAngle, calculateElbowAngle, calculateShoulderAngle } from '../utils/angleCalculator';
import { EXERCISE_CONFIGS, getAngleStatus } from '../utils/exerciseConfig';
import type { ExerciseType } from '../utils/exerciseConfig';

interface ExerciseViewProps {
  exerciseType: ExerciseType;
  onBack: () => void;
}

export function ExerciseView({ exerciseType, onBack }: ExerciseViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackColor, setFeedbackColor] = useState<'green' | 'yellow' | 'red'>('green');
  const [angleDisplay, setAngleDisplay] = useState<{ knee?: number; elbow?: number; shoulder?: number }>({});

  const config = EXERCISE_CONFIGS[exerciseType];
  const { isReady, isDetecting, latestResult, startDetection, stopDetection } = usePoseDetection(videoRef, exerciseType);

  // 카메라 시작
  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
          setIsCameraReady(true);
        }
      } catch (error) {
        console.error('카메라 접근 실패:', error);
        alert('카메라 접근이 필요합니다. 브라우저 설정에서 카메라를 허용해주세요.');
      }
    }

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // 포즈 감지 시작
  useEffect(() => {
    if (isReady && isCameraReady) {
      startDetection();
    }
    return () => {
      stopDetection();
    };
  }, [isReady, isCameraReady, startDetection, stopDetection]);

  // 각도 계산 및 피드백 생성
  useEffect(() => {
    if (!latestResult || !latestResult.landmarks) return;

    const landmarks = latestResult.landmarks;
    const angles: { knee?: number; elbow?: number; shoulder?: number } = {};
    const statuses: Array<'correct' | 'warning' | 'error'> = [];

    // 무릎 각도 (스쿼트, 런지)
    if (config.angles.knee) {
      const leftHip = landmarks[23];
      const leftKnee = landmarks[25];
      const leftAnkle = landmarks[27];
      const rightHip = landmarks[24];
      const rightKnee = landmarks[26];
      const rightAnkle = landmarks[28];

      if (leftHip && leftKnee && leftAnkle && rightHip && rightKnee && rightAnkle) {
        const leftAngle = calculateKneeAngle(leftHip, leftKnee, leftAnkle);
        const rightAngle = calculateKneeAngle(rightHip, rightKnee, rightAnkle);
        const avgAngle = (leftAngle + rightAngle) / 2;
        angles.knee = avgAngle;
        statuses.push(getAngleStatus(avgAngle, config.angles.knee));
      }
    }

    // 팔꿈치 각도 (플랭크, 푸시업)
    if (config.angles.elbow) {
      const leftShoulder = landmarks[11];
      const leftElbow = landmarks[13];
      const leftWrist = landmarks[15];
      const rightShoulder = landmarks[12];
      const rightElbow = landmarks[14];
      const rightWrist = landmarks[16];

      if (leftShoulder && leftElbow && leftWrist && rightShoulder && rightElbow && rightWrist) {
        const leftAngle = calculateElbowAngle(leftShoulder, leftElbow, leftWrist);
        const rightAngle = calculateElbowAngle(rightShoulder, rightElbow, rightWrist);
        const avgAngle = (leftAngle + rightAngle) / 2;
        angles.elbow = avgAngle;
        statuses.push(getAngleStatus(avgAngle, config.angles.elbow));
      }
    }

    // 어깨 각도 (스쿼트, 플랭크, 푸시업)
    if (config.angles.shoulder) {
      const leftHip = landmarks[23];
      const leftShoulder = landmarks[11];
      const leftElbow = landmarks[13];
      const rightHip = landmarks[24];
      const rightShoulder = landmarks[12];
      const rightElbow = landmarks[14];

      if (leftHip && leftShoulder && leftElbow && rightHip && rightShoulder && rightElbow) {
        const leftAngle = calculateShoulderAngle(leftHip, leftShoulder, leftElbow);
        const rightAngle = calculateShoulderAngle(rightHip, rightShoulder, rightElbow);
        const avgAngle = (leftAngle + rightAngle) / 2;
        angles.shoulder = avgAngle;
        statuses.push(getAngleStatus(avgAngle, config.angles.shoulder));
      }
    }

    setAngleDisplay(angles);

    // 최종 상태 결정: error > warning > correct
    let overallStatus: 'correct' | 'warning' | 'error' = 'correct';
    if (statuses.includes('error')) {
      overallStatus = 'error';
    } else if (statuses.includes('warning')) {
      overallStatus = 'warning';
    }

    // 피드백 메시지 및 색상 설정
    if (overallStatus === 'correct') {
      setFeedbackMessage(config.feedback.correct);
      setFeedbackColor('green');
    } else if (overallStatus === 'warning') {
      setFeedbackMessage(config.feedback.incorrect);
      setFeedbackColor('yellow');
    } else {
      setFeedbackMessage(config.feedback.incorrect);
      setFeedbackColor('red');
    }
  }, [latestResult, config]);

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={onBack} style={{ marginBottom: '20px', padding: '10px 20px' }}>
        ← 뒤로
      </button>

      <h1>{config.name}</h1>
      <p style={{ color: '#666', marginBottom: '20px' }}>{config.description}</p>

      <div style={{ position: 'relative', width: '100%', maxWidth: '640px', margin: '0 auto' }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: '100%',
            borderRadius: '8px',
            transform: 'scaleX(-1)'
          }}
        />
        <PoseOverlay
          landmarks={latestResult?.landmarks || null}
          videoWidth={640}
          videoHeight={480}
          feedbackColor={feedbackColor}
        />
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <div style={{
          padding: '20px',
          borderRadius: '8px',
          backgroundColor: feedbackColor === 'green' ? '#d1fae5' : feedbackColor === 'yellow' ? '#fef3c7' : '#fee2e2',
          color: feedbackColor === 'green' ? '#065f46' : feedbackColor === 'yellow' ? '#92400e' : '#991b1b',
          fontSize: '24px',
          fontWeight: 'bold',
          marginBottom: '20px'
        }}>
          {feedbackMessage}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
          {angleDisplay.knee !== undefined && (
            <div style={{ padding: '15px', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3b82f6' }}>
                {angleDisplay.knee.toFixed(0)}°
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>무릎 각도</div>
            </div>
          )}
          {angleDisplay.elbow !== undefined && (
            <div style={{ padding: '15px', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3b82f6' }}>
                {angleDisplay.elbow.toFixed(0)}°
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>팔꿈치 각도</div>
            </div>
          )}
          {angleDisplay.shoulder !== undefined && (
            <div style={{ padding: '15px', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3b82f6' }}>
                {angleDisplay.shoulder.toFixed(0)}°
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>어깨 각도</div>
            </div>
          )}
        </div>

        <div style={{ marginTop: '20px', fontSize: '14px', color: '#6b7280' }}>
          {isReady ? '✅ 포즈 감지 준비 완료' : '⏳ 포즈 감지 로딩 중...'}
          {isDetecting && ' | 🎯 실시간 감지 중'}
        </div>
      </div>

      <VoiceFeedback message={feedbackMessage} shouldSpeak={true} />
    </div>
  );
}
