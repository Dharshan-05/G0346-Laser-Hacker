import { areAllReceiversActivated } from './receiver.js';

/**
 * Evaluates receiver activation, camera detection, laser contact, hazard tripwires, and timeouts.
 */
export function evaluateAlarmState({
  laserResult,
  receivers = [],
  receiver = null,
  cameraDetected = false,
  timeRemaining = 0,
  timeLimit = null
}) {
  const recList = receivers.length ? receivers : receiver ? [receiver] : [];
  const hitIds = laserResult?.receiverHitIds ?? (laserResult?.receiverHitId ? [laserResult.receiverHitId] : []);
  const receiverActivated = areAllReceiversActivated(recList, hitIds);

  let alarmTriggered = false;
  let failureReason = null;

  if (cameraDetected) {
    alarmTriggered = true;
    failureReason = 'Detected by security camera!';
  } else if (laserResult?.playerHit) {
    alarmTriggered = true;
    failureReason = 'Operative touched an active security laser!';
  } else if (laserResult?.hazardHitId) {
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
