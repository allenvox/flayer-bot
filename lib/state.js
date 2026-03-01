function createState () {
  return {
    isLeadingCows: false,
    isExploring: false,
    exploreReplyTo: null,
    explorePhase: 'exploring',
    exploreAngle: 0,
    exploreStepIndex: 0,
    exploreStartX: 0,
    exploreStartZ: 0
  }
}

module.exports = { createState }
