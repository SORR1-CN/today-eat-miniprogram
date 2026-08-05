const MOTION_CONFIG = Object.freeze({
  wheel: Object.freeze({
    rotationCount: 6,
    degreesPerTurn: 360,
    duration: 5000,
    phaseRatios: Object.freeze({
      acceleration: 0.07,
      cruise: 0.34,
      deceleration: 0.35,
      glide: 0.24
    }),
    distanceRatios: Object.freeze({
      acceleration: 0.052,
      cruise: 0.5,
      deceleration: 0.398,
      glide: 0.05
    }),
    decelerationCurve: Object.freeze({
      startSlope: 1.3,
      endSlope: 0.48
    }),
    glideExponent: 2.6
  }),
  resultReveal: Object.freeze({
    duration: 260,
    easing: 'cubic-bezier(0.2, 0.85, 0.22, 1)',
    offset: 10
  }),
  combo: Object.freeze({
    stagger: 60
  })
});

module.exports = MOTION_CONFIG;
