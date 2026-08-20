export type ExerciseType = 'squat' | 'lunge' | 'plank' | 'pushup';

export interface AngleRange {
  min: number;
  max: number;
  optimal: number;
}

export interface ExerciseConfig {
  name: string;
  description: string;
  angles: {
    knee?: AngleRange;
    elbow?: AngleRange;
    shoulder?: AngleRange;
  };
  feedback: {
    correct: string;
    incorrect: string;
  };
}

export const EXERCISE_CONFIGS: Record<ExerciseType, ExerciseConfig> = {
  squat: {
    name: '스쿼트',
    description: '무릎을 90도까지 굽히고, 허리는 곧게 유지하세요',
    angles: {
      knee: { min: 80, max: 100, optimal: 90 },
      shoulder: { min: 40, max: 60, optimal: 50 }
    },
    feedback: {
      correct: '좋아요! 완벽한 자세입니다',
      incorrect: '무릎을 더 굽히거나 허리를 펴주세요'
    }
  },
  lunge: {
    name: '런지',
    description: '앞쪽 무릎을 90도로 굽히고, 뒷쪽 무릎은 바닥으로 향하게',
    angles: {
      knee: { min: 85, max: 95, optimal: 90 }
    },
    feedback: {
      correct: '훌륭해요! 균형을 잘 잡고 있어요',
      incorrect: '앞쪽 무릎 각도를 조절해주세요'
    }
  },
  plank: {
    name: '플랭크',
    description: '몸을 일직선으로 유지하고, 팔꿈치는 90도로 굽히세요',
    angles: {
      elbow: { min: 85, max: 95, optimal: 90 },
      shoulder: { min: 85, max: 95, optimal: 90 }
    },
    feedback: {
      correct: '완벽한 플랭크 자세입니다',
      incorrect: '허리가 처지거나 팔꿈치 각도를 조절해주세요'
    }
  },
  pushup: {
    name: '푸시업',
    description: '팔꿈치를 90도로 굽히고, 몸을 일직선으로 유지하세요',
    angles: {
      elbow: { min: 85, max: 95, optimal: 90 },
      shoulder: { min: 85, max: 95, optimal: 90 }
    },
    feedback: {
      correct: '좋아요! 정확한 자세로 하고 있어요',
      incorrect: '팔꿈치 각도나 허리 위치를 조절해주세요'
    }
  }
};

export function getAngleStatus(angle: number, range: AngleRange): 'correct' | 'warning' | 'error' {
  if (angle >= range.min && angle <= range.max) {
    return 'correct';
  } else if (Math.abs(angle - range.optimal) <= 15) {
    return 'warning';
  } else {
    return 'error';
  }
}
