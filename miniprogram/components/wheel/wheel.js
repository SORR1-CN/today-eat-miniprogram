const MOTION_CONFIG = require('../../utils/motionConfig');
const motionDebug = require('../../utils/motionDebug');

const DEGREES_PER_TURN = MOTION_CONFIG.wheel.degreesPerTurn;
const SECTOR_COLORS = Object.freeze([
  '#E5E2DA',
  '#D8C5A6',
  '#B8C8D0',
  '#B7C5B8',
  '#D7ADA3',
  '#C2BDCB'
]);
const LOW_DENSITY_SECTOR_COUNT = 20;
const MEDIUM_DENSITY_SECTOR_COUNT = 50;
const LARGE_SECTOR_MIN_ANGLE = DEGREES_PER_TURN / LOW_DENSITY_SECTOR_COUNT;
const MEDIUM_SECTOR_MIN_ANGLE = DEGREES_PER_TURN / MEDIUM_DENSITY_SECTOR_COUNT;
const HUB_RADIUS_PERCENT = 10.7;
const LABEL_EDGE_INSET_PERCENT = 2;
const LABEL_SAFE_WIDTH_RATIO = 0.72;
const LABEL_SAFE_RADIAL_RATIO = 0.82;
const STOP_OFFSET_RATIO = 0.35;
const TICK_SAMPLE_DELAY = 16;
const PREVIEW_SAMPLE_DELAY = 32;
const TRANSITION_WATCHDOG_TOLERANCE = 320;
const TRANSITION_END_EARLY_TOLERANCE = 100;
const PREVIEW_UPDATE_INTERVAL = 32;

/**
 * Normalize an angle to one clockwise turn.
 * @param {number} angle Angle in degrees.
 * @returns {number} Normalized angle in the range 0 to less than 360.
 */
function normalizeAngle(angle) {
  const numericAngle = Number(angle);

  if (!Number.isFinite(numericAngle)) {
    return 0;
  }

  return ((numericAngle % DEGREES_PER_TURN) + DEGREES_PER_TURN) % DEGREES_PER_TURN;
}

/**
 * Build the inline rotation style for the Wheel disc.
 * @param {number} rotation Total clockwise rotation in degrees.
 * @returns {string} Inline CSS style string.
 */
function buildDiscStyle(rotation, duration, easing) {
  const safeRotation = Number.isFinite(Number(rotation)) ? Number(rotation) : 0;
  const safeDuration = Number.isFinite(Number(duration)) && Number(duration) > 0
    ? Number(duration)
    : 0;
  const transition = safeDuration > 0
    ? `transition: transform ${safeDuration}ms ${easing || 'linear'};`
    : 'transition: none;';

  return `transform: rotate(${safeRotation}deg); ${transition}`;
}

/**
 * Calculate the next Wheel rotation from its current rotation and target angle.
 * @param {number} currentRotation Current total rotation in degrees.
 * @param {number} targetAngle Target sector angle in degrees.
 * @returns {number} Rotation that completes the configured full turns and aligns the target.
 */
function getTargetRotation(currentRotation, targetAngle) {
  const normalizedTarget = normalizeAngle(targetAngle);
  const normalizedCurrent = normalizeAngle(currentRotation);
  const desiredRotation = (DEGREES_PER_TURN - normalizedTarget) % DEGREES_PER_TURN;
  const alignmentOffset = (desiredRotation - normalizedCurrent + DEGREES_PER_TURN) % DEGREES_PER_TURN;

  return Number(currentRotation) + MOTION_CONFIG.wheel.rotationCount * DEGREES_PER_TURN + alignmentOffset;
}

/**
 * Resolve a safe visual stopping angle inside the selected sector.
 * @param {number} targetAngle Center angle for the selected sector in degrees.
 * @param {number} sectorCount Number of visible Wheel sectors.
 * @returns {number} Randomized target angle that remains inside the selected sector.
 */
function resolveStopAngle(targetAngle, sectorCount) {
  if (!Number.isInteger(sectorCount) || sectorCount <= 0) {
    return normalizeAngle(targetAngle);
  }

  const sectorAngle = DEGREES_PER_TURN / sectorCount;
  const maxOffset = sectorAngle * STOP_OFFSET_RATIO;
  const randomOffset = (Math.random() * 2 - 1) * maxOffset;

  return normalizeAngle(Number(targetAngle) + randomOffset);
}

/**
 * Return the candidate index currently aligned with the fixed Pointer.
 * @param {number} rotation Current Wheel rotation in degrees.
 * @param {number} sectorCount Number of visible Wheel sectors.
 * @returns {number} Candidate index from 0 to the final sector index.
 */
function getPointerIndex(rotation, sectorCount) {
  if (!Number.isInteger(sectorCount) || sectorCount <= 0) {
    return -1;
  }

  const safeSectorCount = sectorCount;
  const sectorAngle = DEGREES_PER_TURN / safeSectorCount;
  const normalizedRotation = normalizeAngle(rotation);
  const index = Math.round((DEGREES_PER_TURN - normalizedRotation) / sectorAngle);

  return ((index % safeSectorCount) + safeSectorCount) % safeSectorCount;
}

/**
 * Split the supplied duration across the configured physical motion phases.
 * @param {number} duration Total motion duration in milliseconds.
 * @returns {{acceleration: number, cruise: number, deceleration: number, glide: number}} Motion phase durations.
 */
function getPhaseDurations(duration) {
  const safeDuration = Number.isFinite(Number(duration)) && Number(duration) >= 0
    ? Number(duration)
    : 0;
  const acceleration = Math.round(
    safeDuration * MOTION_CONFIG.wheel.phaseRatios.acceleration
  );
  const cruise = Math.round(safeDuration * MOTION_CONFIG.wheel.phaseRatios.cruise);
  const remainingAfterCruise = Math.max(0, safeDuration - acceleration - cruise);
  const deceleration = Math.min(
    Math.round(safeDuration * MOTION_CONFIG.wheel.phaseRatios.deceleration),
    remainingAfterCruise
  );

  return {
    acceleration,
    cruise,
    deceleration,
    glide: Math.max(0, remainingAfterCruise - deceleration)
  };
}

/**
 * Interpolate one phase while preserving configured entry and exit speeds.
 * @param {number} progress Normalized phase time.
 * @param {number} startSlope Entry speed relative to the phase average.
 * @param {number} endSlope Exit speed relative to the phase average.
 * @returns {number} Normalized distance inside the phase.
 */
function getHermiteProgress(progress, startSlope, endSlope) {
  const safeProgress = Math.min(1, Math.max(0, Number(progress) || 0));
  const squared = safeProgress * safeProgress;
  const cubed = squared * safeProgress;
  const startTangent = cubed - 2 * squared + safeProgress;
  const endPosition = -2 * cubed + 3 * squared;
  const endTangent = cubed - squared;

  return startTangent * startSlope + endPosition + endTangent * endSlope;
}

function formatEasingValue(value) {
  return Number(value).toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
}

function getPhaseDefinitions() {
  const decelerationCurve = MOTION_CONFIG.wheel.decelerationCurve;
  const glideSlope = MOTION_CONFIG.wheel.glideExponent;

  return [
    {
      key: 'acceleration',
      label: 'Acceleration',
      easing: 'cubic-bezier(0.333333, 0, 0.666667, 0.333333)'
    },
    {
      key: 'cruise',
      label: 'Cruise',
      easing: 'linear'
    },
    {
      key: 'deceleration',
      label: 'Deceleration',
      easing: `cubic-bezier(0.333333, ${formatEasingValue(decelerationCurve.startSlope / 3)}, 0.666667, ${formatEasingValue(1 - decelerationCurve.endSlope / 3)})`
    },
    {
      key: 'glide',
      label: 'Glide',
      easing: `cubic-bezier(0.333333, ${formatEasingValue(glideSlope / 3)}, 0.666667, 1)`
    }
  ];
}

/**
 * Match the cubic transition used by the view layer for Pointer sampling.
 * With x control points at one-third and two-thirds, CSS time maps directly
 * to the Hermite parameter and does not require a Bezier solver.
 * @param {string} phaseKey Motion phase key.
 * @param {number} progress Normalized elapsed time inside the phase.
 * @returns {number} Normalized distance inside the phase.
 */
function getPhaseProgress(phaseKey, progress) {
  const safeProgress = Math.min(1, Math.max(0, Number(progress) || 0));

  if (phaseKey === 'acceleration') {
    return safeProgress * safeProgress;
  }

  if (phaseKey === 'deceleration') {
    const curve = MOTION_CONFIG.wheel.decelerationCurve;
    return getHermiteProgress(safeProgress, curve.startSlope, curve.endSlope);
  }

  if (phaseKey === 'glide') {
    return getHermiteProgress(safeProgress, MOTION_CONFIG.wheel.glideExponent, 0);
  }

  return safeProgress;
}

function buildMotionPhases(startRotation, targetRotation, phaseDurations) {
  const definitions = getPhaseDefinitions();
  const distanceRatios = MOTION_CONFIG.wheel.distanceRatios;
  const totalDistance = targetRotation - startRotation;
  let cumulativeDistance = 0;

  return definitions.map((definition, index) => {
    const phaseStart = startRotation + totalDistance * cumulativeDistance;
    cumulativeDistance += Number(distanceRatios[definition.key]) || 0;
    const phaseEnd = index === definitions.length - 1
      ? targetRotation
      : startRotation + totalDistance * cumulativeDistance;

    return {
      ...definition,
      duration: Math.max(0, Number(phaseDurations[definition.key]) || 0),
      startRotation: phaseStart,
      endRotation: phaseEnd
    };
  });
}

/**
 * Check whether a Wheel motion run is still active.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @returns {boolean} Whether the run can continue.
 */
function isActiveRun(component, runKey) {
  return !component._isDetached
    && component._motionRun
    && component._motionRun.id === runKey
    && component.data.spinRunKey === runKey
    && (component.data.visualState === 'Spinning' || component.data.visualState === 'Stopping');
}

/**
 * Build the structured context used by centralized Motion debug logs.
 * @param {Object} component Wheel component instance.
 * @returns {Object} Current Wheel Motion context.
 */
function getDebugContext(component) {
  return {
    visualState: component.data.visualState,
    selectedIndex: component.data.selectedIndex,
    targetAngle: component.data.resolvedTargetAngle,
    motionPhase: component.data.motionPhase,
    duration: component.data.phaseDurations
      ? component.data.phaseDurations.acceleration
        + component.data.phaseDurations.cruise
        + component.data.phaseDurations.deceleration
        + component.data.phaseDurations.glide
      : 0,
    completeLocked: Boolean(component._completionLocked || component.data.completeSent)
  };
}

/**
 * Clear timers used for logical sampling and transition recovery.
 * @param {Object} component Wheel component instance.
 * @returns {void}
 */
function clearMotionTimers(component) {
  if (component._sampleTimer) {
    clearTimeout(component._sampleTimer);
    component._sampleTimer = null;
  }

  if (component._phaseWatchdog) {
    clearTimeout(component._phaseWatchdog);
    component._phaseWatchdog = null;
  }
}

/**
 * Return the candidate index currently aligned with the fixed Pointer.
 * @param {Object} component Wheel component instance.
 * @returns {number} Candidate index from the Wheel's current rotation angle.
 */
function getCurrentPointerIndex(component) {
  const sectorItems = Array.isArray(component.data.sectorItems) ? component.data.sectorItems : [];
  const sampledRotation = Number.isFinite(component._sampledRotation)
    ? component._sampledRotation
    : component.data.currentRotation;

  return getPointerIndex(sampledRotation, sectorItems.length);
}

/**
 * Emit the candidate currently aligned with the fixed Pointer.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @param {boolean} forcePreview If true, always emit preview regardless of throttle.
 * @returns {void}
 */
function emitPreview(component, runKey, forcePreview) {
  if (!isActiveRun(component, runKey)) {
    return;
  }

  const index = getCurrentPointerIndex(component);
  const pointerChanged = component._lastPointerIndex !== index;

  if (pointerChanged) {
    const previousIndex = component._lastPointerIndex;
    component._lastPointerIndex = index;

    if (
      component.data.emitSectorChange
      && previousIndex >= 0
      && index >= 0
      && component.data.motionPhase !== 'Stopping'
    ) {
      const foods = Array.isArray(component.data.foods) ? component.data.foods : [];
      const food = foods[index] || null;

      component.triggerEvent('sectorchange', {
        index,
        previousIndex,
        foodId: food && food.id ? food.id : '',
        name: food && food.name ? food.name : '—'
      });
    }
  }

  const now = Date.now();
  const shouldUpdatePreview = forcePreview === true
    || (pointerChanged && now - (component._lastPreviewAt || 0) >= PREVIEW_UPDATE_INTERVAL);

  if (shouldUpdatePreview) {
    const foods = Array.isArray(component.data.foods) ? component.data.foods : [];
    const food = foods[index] || null;

    component._lastPreviewAt = now;
    component.triggerEvent('preview', {
      index,
      foodId: food && food.id ? food.id : '',
      name: food && food.name ? food.name : '—',
      empty: !food
    });
  }
}

/**
 * Sample Pointer state from the same phase descriptor used by CSS transition.
 * This timer never writes visual rotation through setData.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @param {number} phaseIndex Active phase index.
 * @returns {void}
 */
function sampleMotionPhase(component, runKey, phaseIndex) {
  if (!isActiveRun(component, runKey) || component._pageHidden) {
    return;
  }

  const run = component._motionRun;
  const phase = run && run.phases[phaseIndex];

  if (!phase || run.phaseIndex !== phaseIndex || !phase.startedAt) {
    return;
  }

  component._sampleTimer = null;
  const elapsed = Date.now() - phase.startedAt;
  const timeProgress = phase.duration > 0
    ? Math.min(1, Math.max(0, elapsed / phase.duration))
    : 1;
  const distanceProgress = getPhaseProgress(phase.key, timeProgress);

  component._sampledRotation = phase.startRotation
    + (phase.endRotation - phase.startRotation) * distanceProgress;
  emitPreview(component, runKey);

  if (timeProgress < 1) {
    component._sampleTimer = setTimeout(() => {
      sampleMotionPhase(component, runKey, phaseIndex);
    }, component.data.emitSectorChange ? TICK_SAMPLE_DELAY : PREVIEW_SAMPLE_DELAY);
  }
}

/**
 * Run work after the current setData payload reaches the view layer.
 * @param {Object} component Wheel component instance.
 * @param {Function} callback Work to run after view commit.
 * @returns {void}
 */
function afterViewCommit(component, callback) {
  if (component._isDetached) {
    return;
  }

  if (typeof wx !== 'undefined' && typeof wx.nextTick === 'function') {
    wx.nextTick(callback);
    return;
  }

  setTimeout(callback, 0);
}

/**
 * Advance after a confirmed or safely recovered phase boundary.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @param {number} phaseIndex Completed phase index.
 * @param {string} source Completion source for diagnostics.
 * @returns {void}
 */
function finishMotionPhase(component, runKey, phaseIndex, source) {
  if (!isActiveRun(component, runKey)) {
    return;
  }

  const run = component._motionRun;
  const phase = run && run.phases[phaseIndex];

  if (!phase || run.phaseIndex !== phaseIndex || phase.finished) {
    return;
  }

  phase.finished = true;
  clearMotionTimers(component);
  component._sampledRotation = phase.endRotation;
  emitPreview(component, runKey);

  motionDebug.log('wheel.phase.complete', {
    ...getDebugContext(component),
    phase: phase.label,
    source
  });

  if (phaseIndex < run.phases.length - 1) {
    beginMotionPhase(component, runKey, phaseIndex + 1);
    return;
  }

  startStopping(component, runKey);
}

/**
 * Recover a missing transitionend without allowing a timer to reveal Result.
 * The expected phase target is committed without transition first; only its
 * view callback may advance the lifecycle.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @param {number} phaseIndex Active phase index.
 * @param {string} reason Recovery reason.
 * @returns {void}
 */
function recoverMotionPhase(component, runKey, phaseIndex, reason) {
  if (!isActiveRun(component, runKey)) {
    return;
  }

  const run = component._motionRun;
  const phase = run && run.phases[phaseIndex];

  if (!phase || run.phaseIndex !== phaseIndex || phase.finished || phase.recovering) {
    return;
  }

  phase.recovering = true;
  clearMotionTimers(component);
  component._sampledRotation = phase.endRotation;

  motionDebug.log('wheel.phase.recover', {
    ...getDebugContext(component),
    phase: phase.label,
    reason
  });

  component.setData({
    currentRotation: phase.endRotation,
    discStyle: buildDiscStyle(phase.endRotation)
  }, () => {
    afterViewCommit(component, () => {
      if (!isActiveRun(component, runKey)) {
        return;
      }

      phase.recovering = false;
      finishMotionPhase(component, runKey, phaseIndex, reason);
    });
  });
}

/**
 * Start one compositor-driven transition phase.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @param {number} phaseIndex Phase index to start.
 * @returns {void}
 */
function beginMotionPhase(component, runKey, phaseIndex) {
  if (!isActiveRun(component, runKey)) {
    return;
  }

  const run = component._motionRun;
  const phase = run && run.phases[phaseIndex];

  if (!phase) {
    recoverMotionPhase(component, runKey, Math.max(0, phaseIndex - 1), 'missing-phase');
    return;
  }

  clearMotionTimers(component);
  run.phaseIndex = phaseIndex;
  phase.finished = false;
  phase.recovering = false;
  phase.startedAt = 0;
  component._sampledRotation = phase.startRotation;

  component.setData({
    currentRotation: phase.endRotation,
    motionPhase: phase.label,
    discStyle: buildDiscStyle(phase.endRotation, phase.duration, phase.easing)
  }, () => {
    if (
      !isActiveRun(component, runKey)
      || component._pageHidden
      || run.phaseIndex !== phaseIndex
    ) {
      return;
    }

    // Calibrate the logical sampler when the transition style reaches the view.
    phase.startedAt = Date.now();
    sampleMotionPhase(component, runKey, phaseIndex);

    if (phase.duration <= 0) {
      recoverMotionPhase(component, runKey, phaseIndex, 'zero-duration');
      return;
    }

    component._phaseWatchdog = setTimeout(() => {
      recoverMotionPhase(component, runKey, phaseIndex, 'transition-watchdog');
    }, phase.duration + TRANSITION_WATCHDOG_TOLERANCE);
  });
}

/**
 * Accept only the transform transition belonging to the current run and phase.
 * @param {Object} component Wheel component instance.
 * @param {Object} event Mini Program transitionend event.
 * @returns {void}
 */
function handleDiscTransitionEnd(component, event) {
  const propertyName = event && event.detail ? event.detail.propertyName : '';

  if (propertyName && propertyName !== 'transform') {
    return;
  }

  const run = component._motionRun;

  if (!run || component._pageHidden || !isActiveRun(component, run.id)) {
    return;
  }

  const phaseIndex = run.phaseIndex;
  const phase = run.phases[phaseIndex];

  if (!phase || phase.finished || phase.recovering) {
    return;
  }

  const elapsed = Date.now() - phase.startedAt;

  if (elapsed + TRANSITION_END_EARLY_TOLERANCE < phase.duration) {
    motionDebug.log('wheel.phase.stale-transitionend', {
      ...getDebugContext(component),
      phase: phase.label,
      elapsed
    });
    return;
  }

  finishMotionPhase(component, run.id, phaseIndex, 'transitionend');
}

/**
 * Complete the current rotation exactly once.
 * @param {Object} component Wheel component instance.
 * @returns {void}
 */
function completeRotation(component, runKey) {
  if (
    !isActiveRun(component, runKey)
    ||
    (component.data.visualState !== 'Spinning' && component.data.visualState !== 'Stopping')
    || component.data.motionPhase !== 'Stopping'
    || component.data.completeSent
    || component._completionLocked
  ) {
    return;
  }

  component._completionLocked = true;
  motionDebug.log('wheel.complete.locked', getDebugContext(component));
  clearMotionTimers(component);

  component.setData({ completeSent: true }, () => {
    component.triggerEvent('complete', {
      selectedIndex: component.data.selectedIndex,
      targetAngle: normalizeAngle(component.data.resolvedTargetAngle)
    });
  });
}

/**
 * Start the natural stopping phase at the exact selected angle.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @returns {void}
 */
function startStopping(component, runKey) {
  if (!isActiveRun(component, runKey) || component.data.motionPhase === 'Stopping') {
    return;
  }

  clearMotionTimers(component);

  motionDebug.log('wheel.phase.stopping', {
    ...getDebugContext(component),
    settleDuration: 0
  });

  component.setData({
    motionPhase: 'Stopping',
    currentRotation: component.data.targetRotation,
    discStyle: buildDiscStyle(component.data.targetRotation)
  }, () => {
    afterViewCommit(component, () => {
      if (!isActiveRun(component, runKey)) {
        return;
      }

      // Result can only follow an exact final transform committed to the view.
      emitPreview(component, runKey, true);
      component.triggerEvent('stopping');
      completeRotation(component, runKey);
    });
  });
}

/**
 * Start one physical Wheel rotation.
 * @param {Object} component Wheel component instance.
 * @param {number} targetAngle Target sector angle in degrees.
 * @param {number} duration Rotation duration in milliseconds.
 * @returns {void}
 */
function startRotation(component, targetAngle, duration) {
  const safeTargetAngle = Number.isFinite(Number(targetAngle)) ? Number(targetAngle) : 0;
  const safeDuration = Number.isFinite(Number(duration)) && Number(duration) >= 0
    ? Number(duration)
    : MOTION_CONFIG.wheel.duration;
  const runSequence = (component._runSequence || 0) + 1;
  const runKey = `wheel-${Date.now()}-${runSequence}`;

  component._runSequence = runSequence;
  clearMotionTimers(component);
  component._isDetached = false;
  component._completionLocked = false;

  const startRotationValue = component.data.currentRotation;
  const sectorCount = Array.isArray(component.data.sectorItems)
    ? component.data.sectorItems.length
    : 0;

  component._lastPointerIndex = getPointerIndex(startRotationValue, sectorCount);
  component._lastPreviewAt = 0;
  const resolvedTargetAngle = resolveStopAngle(safeTargetAngle, sectorCount);
  const targetRotation = getTargetRotation(startRotationValue, resolvedTargetAngle);
  const phaseDurations = getPhaseDurations(safeDuration);
  const phases = buildMotionPhases(startRotationValue, targetRotation, phaseDurations);

  component._motionRun = {
    id: runKey,
    phaseIndex: -1,
    phases
  };
  component._sampledRotation = startRotationValue;

  motionDebug.log('wheel.start', {
    ...getDebugContext(component),
    targetAngle: resolvedTargetAngle,
    targetRotation,
    duration: safeDuration,
    phaseDurations
  });

  component.setData({
    currentRotation: startRotationValue,
    resolvedTargetAngle,
    targetRotation,
    phaseDurations,
    motionPhase: 'Acceleration',
    discStyle: buildDiscStyle(startRotationValue),
    spinRunKey: runKey,
    completeSent: false
  }, () => {
    if (!isActiveRun(component, runKey)) {
      return;
    }

    afterViewCommit(component, () => {
      beginMotionPhase(component, runKey, 0);
    });
  });
}

/**
 * Apply the visual state transition for a Wheel instance.
 * @param {Object} component Wheel component instance.
 * @param {string} visualState Current visual state.
 * @param {number} targetAngle Target sector angle in degrees.
 * @param {number} duration Rotation duration in milliseconds.
 * @returns {void}
 */
function handleVisualStateChange(component, visualState, targetAngle, duration) {
  motionDebug.log('wheel.visualState', {
    ...getDebugContext(component),
    nextVisualState: visualState,
    nextTargetAngle: targetAngle,
    duration
  });

  if (visualState === 'Stopping') {
    return;
  }

  if (visualState === 'Spinning') {
    startRotation(component, targetAngle, duration);
    return;
  }

  clearMotionTimers(component);
  component._motionRun = null;
  component._completionLocked = false;
  component._lastPointerIndex = null;
  component.setData({
    discStyle: buildDiscStyle(component.data.currentRotation),
    motionPhase: visualState,
    spinRunKey: '',
    completeSent: false
  });
}

/**
 * Return the display constraints for a dynamic Wheel label.
 * @param {number} sectorCount Number of sectors in the current Wheel.
 * @param {boolean} compact Whether the Wheel is rendered in the Combo layout.
 * @returns {{fontSize: number, radius: number, lineHeight: number}} Label display settings.
 */
function getLabelConfig(sectorCount, compact) {
  const sectorAngle = sectorCount > 0 ? DEGREES_PER_TURN / sectorCount : 0;

  if (compact && sectorAngle < MEDIUM_SECTOR_MIN_ANGLE) {
    return {
      fontSize: 10,
      radius: 40,
      lineHeight: 1.05
    };
  }

  if (compact && sectorAngle < LARGE_SECTOR_MIN_ANGLE) {
    return {
      fontSize: 12,
      radius: 40,
      lineHeight: 1.1
    };
  }

  if (compact) {
    return {
      fontSize: 15,
      radius: 40,
      lineHeight: 1.1
    };
  }

  if (sectorAngle < MEDIUM_SECTOR_MIN_ANGLE) {
    return {
      fontSize: 12,
      radius: 41,
      lineHeight: 1.05
    };
  }

  if (sectorAngle < LARGE_SECTOR_MIN_ANGLE) {
    return {
      fontSize: 16,
      radius: 41,
      lineHeight: 1.1
    };
  }

  return {
    fontSize: 22,
    radius: 41,
    lineHeight: 1.15
  };
}

/**
 * Calculate the visual bounds available to one radial label.
 * @param {number} sectorAngle Sector angle in degrees.
 * @param {number} radius Label distance from center in Wheel percentage coordinates.
 * @returns {{widthPercent: number, heightPercent: number}} Safe label bounds.
 */
function getLabelBounds(sectorAngle, radius) {
  const halfSectorRadians = (Math.max(0, sectorAngle) * Math.PI) / 360;
  const sectorChordPercent = 2 * radius * Math.tan(halfSectorRadians);
  const centerDistancePercent = radius;
  const innerAvailablePercent = centerDistancePercent
    - HUB_RADIUS_PERCENT
    - LABEL_EDGE_INSET_PERCENT;
  const outerAvailablePercent = 50
    - centerDistancePercent
    - LABEL_EDGE_INSET_PERCENT;

  return {
    widthPercent: Math.max(0.35, sectorChordPercent * LABEL_SAFE_WIDTH_RATIO),
    heightPercent: Math.max(
      3,
      Math.min(innerAvailablePercent, outerAvailablePercent) * 2 * LABEL_SAFE_RADIAL_RATIO
    )
  };
}

/**
 * Calculate the radial position for one Wheel label.
 * @param {number} angle Sector center angle in degrees, where zero points upward.
 * @param {number} radius Radial distance from center in Wheel percentage coordinates.
 * @returns {{x: number, y: number}} Percentage position inside the Wheel.
 */
function getTextPosition(angle, radius) {
  const radians = (angle * Math.PI) / 180;

  return {
    x: 50 + radius * Math.sin(radians),
    y: 50 - radius * Math.cos(radians)
  };
}

/**
 * Build the inline position for one dynamic Wheel sector label wrapper.
 * @param {{x: number, y: number}} textPosition Percentage position inside the Wheel.
 * @param {number} textRotation Label rotation in degrees.
 * @param {{widthPercent: number, heightPercent: number}} bounds Label container dimensions.
 * @returns {string} Inline CSS style string.
 */
function buildSectorStyle(textPosition, textRotation, bounds) {
  const left = textPosition.x - bounds.widthPercent / 2;
  const top = textPosition.y - bounds.heightPercent / 2;

  return `left:${left.toFixed(3)}%;top:${top.toFixed(3)}%;width:${bounds.widthPercent.toFixed(3)}%;height:${bounds.heightPercent.toFixed(3)}%;transform:rotate(${textRotation}deg);`;
}

/**
 * Build the inline orientation and size for one dynamic Wheel label.
 * @param {{fontSize: number, lineHeight: number}} config Label display settings.
 * @returns {string} Inline CSS style string.
 */
function buildLabelStyle(config) {
  return `width:100%;height:100%;font-size:${config.fontSize}rpx;line-height:${config.lineHeight};`;
}

/**
 * Build the dynamic conic-gradient used to paint all Wheel sectors.
 * @param {number} sectorCount Number of sectors in the current Wheel.
 * @returns {string} Inline CSS background style string.
 */
function buildDiscBackgroundStyle(sectorCount) {
  if (!Number.isInteger(sectorCount) || sectorCount <= 0) {
    return 'background:var(--wheel-empty,#FFF1EA);';
  }

  const sectorAngle = DEGREES_PER_TURN / sectorCount;
  const stops = Array.from({ length: sectorCount }, (item, index) => {
    const startAngle = (sectorAngle * index).toFixed(3);
    const endAngle = (sectorAngle * (index + 1)).toFixed(3);
    const colorIndex = index % SECTOR_COLORS.length;
    const color = `var(--wheel-sector-${colorIndex},${SECTOR_COLORS[colorIndex]})`;

    return `${color} ${startAngle}deg ${endAngle}deg`;
  });

  return `background:conic-gradient(from ${(-sectorAngle / 2).toFixed(3)}deg,${stops.join(',')});`;
}

/**
 * Create visual Wheel sectors from the current candidate pool.
 * @param {Array} foods Current candidate pool.
 * @param {boolean} compact Whether the Wheel is rendered in the Combo layout.
 * @returns {Array} Dynamic visual sector descriptors.
 */
function buildSectorItems(foods, compact) {
  const sourceFoods = Array.isArray(foods) ? foods : [];
  const sectorCount = sourceFoods.length;

  if (!sectorCount) {
    return [];
  }

  const sectorAngle = DEGREES_PER_TURN / sectorCount;
  const labelConfig = getLabelConfig(sectorCount, compact);
  const labelBounds = getLabelBounds(sectorAngle, labelConfig.radius);

  return sourceFoods.map((food, index) => {
    const centerAngle = sectorAngle * index;
    const label = food && food.name ? food.name : '—';
    const textPosition = getTextPosition(centerAngle, labelConfig.radius);
    const textRotation = centerAngle;

    return {
      index,
      food,
      label,
      angle: centerAngle,
      sectorAngle,
      centerAngle,
      radius: labelConfig.radius,
      textRotation,
      textPosition,
      labelRotation: textRotation,
      labelPosition: textPosition,
      showLabel: true,
      sectorStyle: buildSectorStyle(textPosition, textRotation, labelBounds),
      labelStyle: buildLabelStyle(labelConfig)
    };
  });
}

Component({
  properties: {
    foods: {
      type: Array,
      value: []
    },
    compact: {
      type: Boolean,
      value: false
    },
    selectedIndex: {
      type: Number,
      value: -1
    },
    targetAngle: {
      type: Number,
      value: 0
    },
    visualState: {
      type: String,
      value: 'Idle'
    },
    duration: {
      type: Number,
      value: 0
    },
    emitSectorChange: {
      type: Boolean,
      value: false
    }
  },

  data: {
    sectorItems: buildSectorItems([], false),
    discBackgroundStyle: buildDiscBackgroundStyle(0),
    currentRotation: 0,
    resolvedTargetAngle: 0,
    targetRotation: 0,
    phaseDurations: {
      acceleration: 0,
      cruise: 0,
      deceleration: 0,
      glide: 0
    },
    motionPhase: 'Idle',
    discStyle: buildDiscStyle(0),
    spinRunKey: '',
    completeSent: false
  },

  observers: {
    'foods, compact': function (foods, compact) {
      const sourceFoods = Array.isArray(foods) ? foods : [];

      this.setData({
        sectorItems: buildSectorItems(sourceFoods, compact === true),
        discBackgroundStyle: buildDiscBackgroundStyle(sourceFoods.length)
      });
    },
    'visualState, targetAngle, duration': function (visualState, targetAngle, duration) {
      handleVisualStateChange(this, visualState, targetAngle, duration);
    }
  },

  methods: {
    onDiscTransitionEnd(event) {
      handleDiscTransitionEnd(this, event);
    }
  },

  lifetimes: {
    attached() {
      this._isDetached = false;
      this._pageHidden = false;
    },

    detached() {
      this._isDetached = true;
      clearMotionTimers(this);
      this._motionRun = null;
      this._lastPointerIndex = null;
    }
  },

  pageLifetimes: {
    hide() {
      this._pageHidden = true;
      clearMotionTimers(this);
    },

    show() {
      const wasHidden = this._pageHidden;
      this._pageHidden = false;
      const run = this._motionRun;

      if (wasHidden && run && isActiveRun(this, run.id)) {
        recoverMotionPhase(this, run.id, run.phaseIndex, 'page-resume');
      }
    }
  }
});
