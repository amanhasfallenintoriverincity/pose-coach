export interface Point {
  x: number;
  y: number;
  z?: number;
}

/**
 * 세 점 사이의 각도를 계산합니다 (도 단위)
 * @param a 첫 번째 점
 * @param b 중간 점 (각도의 꼭짓점)
 * @param c 세 번째 점
 * @returns 0-180도 사이의 각도
 */
export function calculateAngle(a: Point, b: Point, c: Point): number {
  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };
  
  const dot = ab.x * cb.x + ab.y * cb.y;
  const cross = ab.x * cb.y - ab.y * cb.x;
  
  return Math.abs(Math.atan2(cross, dot) * 180 / Math.PI);
}

/**
 * 무릎 각도를 계산합니다
 * @param hip 고관절 키포인트
 * @param knee 무릎 키포인트
 * @param ankle 발목 키포인트
 * @returns 무릎 각도 (도)
 */
export function calculateKneeAngle(hip: Point, knee: Point, ankle: Point): number {
  return calculateAngle(hip, knee, ankle);
}

/**
 * 팔꿈치 각도를 계산합니다
 * @param shoulder 어깨 키포인트
 * @param elbow 팔꿈치 키포인트
 * @param wrist 손목 키포인트
 * @returns 팔꿈치 각도 (도)
 */
export function calculateElbowAngle(shoulder: Point, elbow: Point, wrist: Point): number {
  return calculateAngle(shoulder, elbow, wrist);
}

/**
 * 어깨 각도를 계산합니다
 * @param hip 고관절 키포인트
 * @param shoulder 어깨 키포인트
 * @param elbow 팔꿈치 키포인트
 * @returns 어깨 각도 (도)
 */
export function calculateShoulderAngle(hip: Point, shoulder: Point, elbow: Point): number {
  return calculateAngle(hip, shoulder, elbow);
}
