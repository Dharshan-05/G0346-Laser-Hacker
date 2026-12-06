export function createPlayer(spawn) {
  return {
    x: spawn?.x ?? 100,
    y: spawn?.y ?? 450,
    radius: 15,
    speed: 195,
    vx: 0,
    vy: 0,
    facingAngle: 0,
    facingDir: 'right',
    isMoving: false,
    walkPhase: 0
  };
}
