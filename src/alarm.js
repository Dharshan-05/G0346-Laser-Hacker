/**
 * Evaluates receiver activation and alarm tripwire/timeout failure states.
 */
export function evaluateAlarmState({ laserResult, receiver, timeRemaining, timeLimit }) {
  const receiverActivated = Boolean(laserResult && laserResult.receiverHitId === receiver.id);
  const hazardTriggered = Boolean(laserResult && laserResult.hazardHitId);

  let alarmTriggered = false;
  let failureReason = null;

  if (hazardTriggered) {
    alarmTriggered = true;
    failureReason = 'Laser struck a security tripwire sensor!';
  } else if (timeLimit !== null && timeLimit > 0 && timeRemaining <= 0) {
    alarmTriggered = true;
    failureReason = 'Security lockdown timer expired!';
  }

  return {
    receiverActivated,
    alarmTriggered,
    failureReason
  };
}
