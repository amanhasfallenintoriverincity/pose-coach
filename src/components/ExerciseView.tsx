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

  const feedbackBgColor = feedbackColor === 'green' ? '#E8F5E9' : feedbackColor === 'yellow' ? '#FFF3E0' : '#FFEBEE';
  const feedbackTextColor = feedbackColor === 'green' ? '#2E7D32' : feedbackColor === 'yellow' ? '#F57C00' : '#C62828';

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Segoe UI", sans-serif'
    }}>
      {/* iPhone Frame */}
      <div style={{
        width: '393px',
        height: '852px',
        backgroundColor: '#000',
        borderRadius: '55px',
        padding: '12px',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
        position: 'relative'
      }}>
        {/* Screen */}
        <div style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#FFFFFF',
          borderRadius: '44px',
          overflow: 'hidden',
          position: 'relative'
        }}>
          {/* Dynamic Island */}
          <div style={{
            position: 'absolute',
            top: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '126px',
            height: '37px',
            backgroundColor: '#000',
            borderRadius: '19px',
            zIndex: 100
          }} />

          {/* Status Bar */}
          <div style={{
            height: '59px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            padding: '0 32px 8px',
            fontSize: '15px',
            fontWeight: '600'
          }}>
            <span>9:41</span>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <svg width="18" height="12" viewBox="0 0 18 12" fill="none">
                <rect x="0" y="6" width="3" height="6" rx="1" fill="#000"/>
                <rect x="5" y="4" width="3" height="8" rx="1" fill="#000"/>
                <rect x="10" y="2" width="3" height="10" rx="1" fill="#000"/>
                <rect x="15" y="0" width="3" height="12" rx="1" fill="#000"/>
              </svg>
              <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
                <path d="M8 2C5.5 2 3.3 3 1.7 4.7L0 3C2 1 4.9 0 8 0s6 1 8 3l-1.7 1.7C12.7 3 10.5 2 8 2z" fill="#000"/>
                <path d="M8 6c-1.7 0-3.2.7-4.3 1.8L2 6.1C3.5 4.7 5.6 4 8 4s4.5.7 6 2.1l-1.7 1.7C11.2 6.7 9.7 6 8 6z" fill="#000"/>
                <circle cx="8" cy="10" r="2" fill="#000"/>
              </svg>
              <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
                <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke="#000" strokeOpacity="0.35"/>
                <rect x="2" y="2" width="19" height="9" rx="2" fill="#000"/>
                <path d="M25 4.5v4a2.5 2.5 0 000-4z" fill="#000" fillOpacity="0.4"/>
              </svg>
            </div>
          </div>

          {/* Navigation Bar */}
          <div style={{
            height: '52px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px'
          }}>
            {/* Back Button */}
            <button
              onClick={onBack}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#F2F2F7',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <svg width="12" height="20" viewBox="0 0 12 20" fill="none">
                <path d="M10 2L2 10l8 8" stroke="#007AFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            {/* Title */}
            <h1 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#000',
              margin: 0
            }}>
              {config.name}
            </h1>

            {/* Right Icon */}
            <button style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: '#F2F2F7',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="1" y="1" width="16" height="16" rx="3" stroke="#007AFF" strokeWidth="1.5" strokeDasharray="3 2"/>
              </svg>
            </button>
          </div>

          {/* Main Content */}
          <div style={{
            padding: '16px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            {/* Video Container */}
            <div style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '4/3',
              backgroundColor: '#000',
              borderRadius: '16px',
              overflow: 'hidden'
            }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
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

            {/* Feedback Box */}
            <div style={{
              backgroundColor: feedbackBgColor,
              borderRadius: '16px',
              padding: '20px',
              textAlign: 'center'
            }}>
              <div style={{
                fontSize: '18px',
                fontWeight: '700',
                color: feedbackTextColor
              }}>
                {feedbackMessage}
              </div>
            </div>

            {/* Angle Display */}
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              {angleDisplay.knee !== undefined && (
                <div style={{
                  backgroundColor: '#F2F2F7',
                  borderRadius: '16px',
                  padding: '16px 24px',
                  textAlign: 'center',
                  flex: 1
                }}>
                  <div style={{
                    fontSize: '28px',
                    fontWeight: '700',
                    color: '#007AFF'
                  }}>
                    {angleDisplay.knee.toFixed(0)}°
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#8E8E93',
                    marginTop: '4px'
                  }}>
                    무릎 각도
                  </div>
                </div>
              )}
              {angleDisplay.elbow !== undefined && (
                <div style={{
                  backgroundColor: '#F2F2F7',
                  borderRadius: '16px',
                  padding: '16px 24px',
                  textAlign: 'center',
                  flex: 1
                }}>
                  <div style={{
                    fontSize: '28px',
                    fontWeight: '700',
                    color: '#007AFF'
                  }}>
                    {angleDisplay.elbow.toFixed(0)}°
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#8E8E93',
                    marginTop: '4px'
                  }}>
                    팔꿈치 각도
                  </div>
                </div>
              )}
              {angleDisplay.shoulder !== undefined && (
                <div style={{
                  backgroundColor: '#F2F2F7',
                  borderRadius: '16px',
                  padding: '16px 24px',
                  textAlign: 'center',
                  flex: 1
                }}>
                  <div style={{
                    fontSize: '28px',
                    fontWeight: '700',
                    color: '#007AFF'
                  }}>
                    {angleDisplay.shoulder.toFixed(0)}°
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#8E8E93',
                    marginTop: '4px'
                  }}>
                    어깨 각도
                  </div>
                </div>
              )}
            </div>

            {/* Status */}
            <div style={{
              backgroundColor: '#F2F2F7',
              borderRadius: '16px',
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <div style={{
                fontSize: '15px',
                fontWeight: '600',
                color: '#000'
              }}>
                {isReady ? 'MEDIA PIPE 로딩됨' : 'MEDIA PIPE 로딩 중...'}
              </div>
              <div style={{
                height: '1px',
                backgroundColor: '#E5E5EA'
              }} />
              <div style={{
                fontSize: '14px',
                color: '#8E8E93'
              }}>
                {isDetecting ? '실시간 감지 중' : '대기 중'}
              </div>
            </div>
          </div>

          {/* Home Indicator */}
          <div style={{
            position: 'absolute',
            bottom: '8px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '134px',
            height: '5px',
            backgroundColor: '#000',
            borderRadius: '3px'
          }} />
        </div>
      </div>

      <VoiceFeedback message={feedbackMessage} shouldSpeak={true} />
    </div>
  );
}
