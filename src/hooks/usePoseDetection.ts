import { useEffect, useRef, useState } from 'react';
import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import type { ExerciseType } from '../utils/exerciseConfig';

export interface PoseLandmark {
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface PoseResult {
  landmarks: PoseLandmark[];
  timestamp: number;
}

export function usePoseDetection(videoRef: React.RefObject<HTMLVideoElement | null>, exerciseType: ExerciseType) {
  const [poseLandmarker, setPoseLandmarker] = useState<PoseLandmarker | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [latestResult, setLatestResult] = useState<PoseResult | null>(null);
  const rafIdRef = useRef<number | undefined>(undefined);
  const lastVideoTimeRef = useRef(-1);

  useEffect(() => {
    async function initPoseLandmarker() {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );
      
      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numPoses: 1
      });
      
      setPoseLandmarker(landmarker);
    }

    initPoseLandmarker();

    return () => {
      if (poseLandmarker) {
        poseLandmarker.close();
      }
    };
  }, [poseLandmarker]);

  useEffect(() => {
    if (!poseLandmarker || !videoRef.current || !isDetecting) return;

    const detect = () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        rafIdRef.current = requestAnimationFrame(detect);
        return;
      }

      if (video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        const startTimeMs = performance.now();
        
        try {
          const result = poseLandmarker.detectForVideo(video, startTimeMs);
          if (result.landmarks && result.landmarks.length > 0) {
            setLatestResult({
              landmarks: result.landmarks[0],
              timestamp: startTimeMs
            });
          }
        } catch (error) {
          console.error('Pose detection error:', error);
        }
      }

      rafIdRef.current = requestAnimationFrame(detect);
    };

    detect();

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [poseLandmarker, videoRef, isDetecting, exerciseType]);

  const startDetection = () => setIsDetecting(true);
  const stopDetection = () => setIsDetecting(false);

  return {
    isReady: poseLandmarker !== null,
    isDetecting,
    latestResult,
    startDetection,
    stopDetection
  };
}
