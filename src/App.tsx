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
              자세교정 AI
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
            padding: '48px 24px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}>
            {/* Exercise Button */}
            <button
              onClick={() => setSelectedExercise('squat')}
              style={{
                backgroundColor: '#007AFF',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '28px',
                padding: '18px 40px',
                fontSize: '20px',
                fontWeight: '700',
                cursor: 'pointer',
                alignSelf: 'flex-start',
                boxShadow: '0 4px 12px rgba(0,122,255,0.3)',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              스쿼트
            </button>

            {/* Status Box */}
            <div style={{
              backgroundColor: '#F2F2F7',
              borderRadius: '16px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{
                fontSize: '17px',
                fontWeight: '600',
                color: '#000'
              }}>
                MEDIA PIPE 로딩됨
              </div>
              <div style={{
                height: '1px',
                backgroundColor: '#E5E5EA'
              }} />
              <div style={{
                fontSize: '16px',
                fontWeight: '400',
                color: '#8E8E93'
              }}>
                100% 정확도
              </div>
            </div>

            {/* Other Exercise Options */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginTop: '16px'
            }}>
              {(['lunge', 'plank', 'pushup'] as ExerciseType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedExercise(type)}
                  style={{
                    backgroundColor: '#F2F2F7',
                    color: '#000',
                    border: 'none',
                    borderRadius: '16px',
                    padding: '16px 24px',
                    fontSize: '17px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E5E5EA'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F2F2F7'}
                >
                  <span style={{ fontSize: '24px' }}>
                    {type === 'lunge' && '🏃'}
                    {type === 'plank' && '🧘'}
                    {type === 'pushup' && '💪'}
                  </span>
                  {EXERCISE_CONFIGS[type].name}
                </button>
              ))}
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
    </div>
  );
}

export default App;
