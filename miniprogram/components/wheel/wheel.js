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
const MOTION_FRAME_DELAY = 16;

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
function buildDiscStyle(rotation) {
  const safeRotation = Number.isFinite(Number(rotation)) ? Number(rotation) : 0;

  return `transform: rotate(${safeRotation}deg);`;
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

/**
 * Calculate the total rotation progress and physical phase for an elapsed duration.
 * @param {number} elapsed Elapsed motion time in milliseconds.
 * @param {number} duration Total motion duration in milliseconds.
 * @returns {{progress: number, phase: string}} Total rotation progress and current phase.
 */
function getPhysicsProgress(elapsed, duration) {
  const safeDuration = Math.max(1, Number(duration) || 1);
  const normalizedTime = Math.min(1, Math.max(0, Number(elapsed) / safeDuration));
  const phaseRatios = MOTION_CONFIG.wheel.phaseRatios;
  const distanceRatios = MOTION_CONFIG.wheel.distanceRatios;
  const accelerationEnd = phaseRatios.acceleration;
  const cruiseEnd = accelerationEnd + phaseRatios.cruise;
  const decelerationEnd = cruiseEnd + phaseRatios.deceleration;

  if (normalizedTime < accelerationEnd) {
    const phaseProgress = normalizedTime / accelerationEnd;

    return {
      progress: distanceRatios.acceleration * phaseProgress * phaseProgress,
      phase: 'Acceleration'
    };
  }

  if (normalizedTime < cruiseEnd) {
    const phaseProgress = (normalizedTime - accelerationEnd) / phaseRatios.cruise;

    return {
      progress: distanceRatios.acceleration + distanceRatios.cruise * phaseProgress,
      phase: 'Cruise'
    };
  }

  if (normalizedTime < decelerationEnd) {
    const phaseProgress = (normalizedTime - cruiseEnd) / phaseRatios.deceleration;
    const curve = MOTION_CONFIG.wheel.decelerationCurve;
    const decelerationProgress = getHermiteProgress(
      phaseProgress,
      curve.startSlope,
      curve.endSlope
    );

    return {
      progress: distanceRatios.acceleration
        + distanceRatios.cruise
        + distanceRatios.deceleration * decelerationProgress,
      phase: 'Deceleration'
    };
  }

  const phaseProgress = phaseRatios.glide > 0
    ? Math.min(1, (normalizedTime - decelerationEnd) / phaseRatios.glide)
    : 1;
  const glideProgress = 1 - Math.pow(
    1 - phaseProgress,
    MOTION_CONFIG.wheel.glideExponent
  );

  return {
    progress: distanceRatios.acceleration
      + distanceRatios.cruise
      + distanceRatios.deceleration
      + distanceRatios.glide * glideProgress,
    phase: 'Glide'
  };
}

/**
 * Check whether a Wheel motion run is still active.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @returns {boolean} Whether the run can continue.
 */
function isActiveRun(component, runKey) {
  return !component._isDetached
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
 * Clear the pending Wheel motion frame for a Wheel instance.
 * @param {Object} component Wheel component instance.
 * @returns {void}
 */
function clearAnimationTimer(component) {
  if (component._frameTimer) {
    clearTimeout(component._frameTimer);
    component._frameTimer = null;
  }
}

/**
 * Return the candidate index currently aligned with the fixed Pointer.
 * @param {Object} component Wheel component instance.
 * @returns {number} Candidate index from the Wheel's rendered rotation angle.
 */
function getCurrentPointerIndex(component) {
  const sectorItems = Array.isArray(component.data.sectorItems) ? component.data.sectorItems : [];

  return getPointerIndex(component.data.currentRotation, sectorItems.length);
}

/**
 * Emit the candidate currently aligned with the fixed Pointer.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @returns {void}
 */
function emitPreview(component, runKey) {
  if (!isActiveRun(component, runKey)) {
    return;
  }

  const index = getCurrentPointerIndex(component);
  const foods = Array.isArray(component.data.foods) ? component.data.foods : [];
  const food = foods[index] || null;

  if (component._lastPointerIndex !== index) {
    const previousIndex = component._lastPointerIndex;
    component._lastPointerIndex = index;

    if (previousIndex >= 0 && index >= 0 && component.data.motionPhase !== 'Stopping') {
      component.triggerEvent('sectorchange', {
        index,
        previousIndex,
        foodId: food && food.id ? food.id : '',
        name: food && food.name ? food.name : '—'
      });
    }
  }

  component.triggerEvent('preview', {
    index,
    foodId: food && food.id ? food.id : '',
    name: food && food.name ? food.name : '—',
    empty: !food
  });
}

/**
 * Render a Wheel animation frame and derive preview data from its rendered rotation angle.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @param {number} startRotation Rotation before this run.
 * @param {number} targetRotation Rotation at the end of the main phase.
 * @param {number} duration Main phase duration in milliseconds.
 * @param {number} startedAt Motion start timestamp.
 * @returns {void}
 */
function renderMotionFrame(component, runKey, startRotation, targetRotation, duration, startedAt) {
  if (!isActiveRun(component, runKey)) {
    return;
  }

  const safeDuration = Math.max(1, Number(duration) || 1);
  const motion = getPhysicsProgress(Date.now() - startedAt, safeDuration);
  const rotationAngle = startRotation
    + (targetRotation - startRotation) * motion.progress;
  const isFinished = motion.progress >= 1;

  component._frameTimer = null;
  component.setData({
    currentRotation: rotationAngle,
    discStyle: buildDiscStyle(rotationAngle),
    motionPhase: motion.phase
  }, () => {
    if (!isActiveRun(component, runKey)) {
      return;
    }

    // Preview reads only the exact rotation angle just committed to the Wheel view.
    emitPreview(component, runKey);

    if (isFinished) {
      startStopping(component, runKey);
      return;
    }

    component._frameTimer = setTimeout(() => {
      renderMotionFrame(component, runKey, startRotation, targetRotation, duration, startedAt);
    }, MOTION_FRAME_DELAY);
  });
}

/**
 * Start Wheel motion frames after the initial rotation state has rendered.
 * @param {Object} component Wheel component instance.
 * @param {string} runKey Motion run identifier.
 * @param {number} startRotation Rotation before this run.
 * @param {number} targetRotation Rotation at the end of the main phase.
 * @param {number} duration Main phase duration in milliseconds.
 * @returns {void}
 */
function startMotionFrames(component, runKey, startRotation, targetRotation, duration) {
  renderMotionFrame(
    component,
    runKey,
    startRotation,
    targetRotation,
    duration,
    Date.now()
  );
}

/**
 * Complete the current rotation exactly once.
 * @param {Object} component Wheel component instance.
 * @returns {void}
 */
function completeRotation(component) {
  if (
    (component.data.visualState !== 'Spinning' && component.data.visualState !== 'Stopping')
    || !component.data.spinRunKey
    || component.data.motionPhase !== 'Stopping'
    || component.data.completeSent
    || component._completionLocked
  ) {
    return;
  }

  component._completionLocked = true;
  motionDebug.log('wheel.complete.locked', getDebugContext(component));
  clearAnimationTimer(component);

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

  clearAnimationTimer(component);

  motionDebug.log('wheel.phase.stopping', {
    ...getDebugContext(component),
    settleDuration: 0
  });

  component.setData({
    motionPhase: 'Stopping',
    currentRotation: component.data.targetRotation,
    discStyle: buildDiscStyle(component.data.targetRotation)
  }, () => {
    // The final preview uses the exact final Wheel angle before the result is revealed.
    emitPreview(component, runKey);
    component.triggerEvent('stopping');
    completeRotation(component);
  });
}

/**
 * Start one physical Wheel rotation with a rendered rotation-angle data source.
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
  const runKey = `${safeTargetAngle}:${safeDuration}`;

  if (component.data.spinRunKey === runKey) {
    return;
  }

  clearAnimationTimer(component);
  component._isDetached = false;
  component._completionLocked = false;

  const startRotationValue = component.data.currentRotation;
  const sectorCount = Array.isArray(component.data.sectorItems)
    ? component.data.sectorItems.length
    : 0;

  component._lastPointerIndex = getPointerIndex(startRotationValue, sectorCount);
  const resolvedTargetAngle = resolveStopAngle(safeTargetAngle, sectorCount);
  const targetRotation = getTargetRotation(startRotationValue, resolvedTargetAngle);
  const phaseDurations = getPhaseDurations(safeDuration);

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

    startMotionFrames(component, runKey, startRotationValue, targetRotation, safeDuration);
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

  clearAnimationTimer(component);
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
 * @returns {{fontSize: number, radius: number, width: number, maxHeight: number, lineHeight: number}} Label display settings.
 */
function getLabelConfig(sectorCount, compact) {
  const sectorAngle = sectorCount > 0 ? DEGREES_PER_TURN / sectorCount : 0;

  if (compact && sectorAngle < MEDIUM_SECTOR_MIN_ANGLE) {
    return {
      fontSize: 10,
      radius: 37,
      lineHeight: 1.05
    };
  }

  if (compact && sectorAngle < LARGE_SECTOR_MIN_ANGLE) {
    return {
      fontSize: 12,
      radius: 37,
      lineHeight: 1.1
    };
  }

  if (compact) {
    return {
      fontSize: 15,
      radius: 37,
      lineHeight: 1.1
    };
  }

  if (sectorAngle < MEDIUM_SECTOR_MIN_ANGLE) {
    return {
      fontSize: 12,
      radius: 39,
      lineHeight: 1.05
    };
  }

  if (sectorAngle < LARGE_SECTOR_MIN_ANGLE) {
    return {
      fontSize: 16,
      radius: 39,
      lineHeight: 1.1
    };
  }

  return {
    fontSize: 22,
    radius: 39,
    lineHeight: 1.15
  };
}

/**
 * Calculate the visual bounds available to one radial label.
 * The width follows the local sector chord at the label radius, while the
 * height stays between the central hub and the outer Wheel edge.
 * @param {number} sectorAngle Sector angle in degrees.
 * @param {number} radius Label distance as a percentage of Wheel radius.
 * @returns {{widthPercent: number, heightPercent: number}} Safe label bounds.
 */
function getLabelBounds(sectorAngle, radius) {
  const halfSectorRadians = (Math.max(0, sectorAngle) * Math.PI) / 360;
  const sectorChordPercent = radius * Math.tan(halfSectorRadians);
  const centerDistancePercent = radius / 2;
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
 * @param {number} radius Radial distance as a percentage of the Wheel radius.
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
  return `left:${textPosition.x.toFixed(3)}%;top:${textPosition.y.toFixed(3)}%;width:${bounds.widthPercent.toFixed(3)}%;height:${bounds.heightPercent.toFixed(3)}%;transform:translate(-50%, -50%) rotate(${textRotation}deg);`;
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

  lifetimes: {
    detached() {
      this._isDetached = true;
      clearAnimationTimer(this);
      this._lastPointerIndex = null;
    }
  }
});
