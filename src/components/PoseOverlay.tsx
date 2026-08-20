import { useEffect, useRef } from 'react';
import type { PoseLandmark } from '../hooks/usePoseDetection';

interface PoseOverlayProps {
  landmarks: PoseLandmark[] | null;
  videoWidth: number;
  videoHeight: number;
  feedbackColor: 'green' | 'yellow' | 'red';
}

const CONNECTIONS = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [11, 23], [12, 24], [23, 24], [23, 25], [25, 27],
  [24, 26], [26, 28]
];

const COLOR_MAP = {
  green: '#4ade80',
  yellow: '#fbbf24',
  red: '#ef4444'
};

export function PoseOverlay({ landmarks, videoWidth, videoHeight, feedbackColor }: PoseOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = videoWidth;
    canvas.height = videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!landmarks) return;

    const color = COLOR_MAP[feedbackColor];

    // 연결선 그리기
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.6;

    CONNECTIONS.forEach(([start, end]) => {
      const startPoint = landmarks[start];
      const endPoint = landmarks[end];
      
      if (startPoint.visibility < 0.5 || endPoint.visibility < 0.5) return;

      ctx.beginPath();
      ctx.moveTo(startPoint.x * canvas.width, startPoint.y * canvas.height);
      ctx.lineTo(endPoint.x * canvas.width, endPoint.y * canvas.height);
      ctx.stroke();
    });

    // 키포인트 그리기
    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    landmarks.forEach((landmark) => {
      if (landmark.visibility < 0.5) return;
      
      ctx.beginPath();
      ctx.arc(
        landmark.x * canvas.width,
        landmark.y * canvas.height,
        5,
        0,
        2 * Math.PI
      );
      ctx.fill();
    });
  }, [landmarks, videoWidth, videoHeight, feedbackColor]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none'
      }}
    />
  );
}
