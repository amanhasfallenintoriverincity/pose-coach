import { useState } from 'react';
import { ExerciseView } from './components/ExerciseView';
import type { ExerciseType } from './utils/exerciseConfig';
import { EXERCISE_CONFIGS } from './utils/exerciseConfig';

function App() {
  const [selectedExercise, setSelectedExercise] = useState<ExerciseType | null>(null);

  if (selectedExercise) {
    return <ExerciseView exerciseType={selectedExercise} onBack={() => setSelectedExercise(null)} />;
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '10px' }}>🏋️ 자세교정 AI</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '40px' }}>
        거울보다 정확하게, 코치처럼 친절하게
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        {(Object.keys(EXERCISE_CONFIGS) as ExerciseType[]).map((type) => {
          const config = EXERCISE_CONFIGS[type];
          return (
            <button
              key={type}
              onClick={() => setSelectedExercise(type)}
              style={{
                padding: '30px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '18px',
                fontWeight: 'bold',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div style={{ fontSize: '32px', marginBottom: '10px' }}>
                {type === 'squat' && '🦵'}
                {type === 'lunge' && '🏃'}
                {type === 'plank' && '🧘'}
                {type === 'pushup' && '💪'}
              </div>
              <div>{config.name}</div>
              <div style={{ fontSize: '14px', fontWeight: 'normal', marginTop: '10px', opacity: 0.9 }}>
                {config.description}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: '60px', padding: '20px', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '10px' }}>📱 사용 방법</h2>
        <ol style={{ lineHeight: '1.8', color: '#4b5563' }}>
          <li>원하는 운동을 선택하세요</li>
          <li>카메라가 전신을 비추도록 위치시키세요</li>
          <li>AI가 실시간으로 자세를 분석합니다</li>
          <li>초록색 = 올바른 자세, 노란색/빨간색 = 교정 필요</li>
          <li>음성 피드백을 들으면서 운동하세요</li>
        </ol>
      </div>
    </div>
  );
}

export default App;
