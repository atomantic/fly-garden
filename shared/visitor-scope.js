/** A runtime survives return and re-entry. The local generation also identifies an
 * admission before a host epoch exists. Neither field grants host authority. */
export function visitScope({ visitGeneration, visitEpoch }) {
  return { visitGeneration, visitEpoch };
}

export function sameVisit(expected, current) {
  return Number.isSafeInteger(expected?.visitGeneration) && expected.visitGeneration >= 0
    && (expected.visitEpoch === null || typeof expected.visitEpoch === 'string' && expected.visitEpoch.length > 0)
    && expected.visitGeneration === current?.visitGeneration && expected.visitEpoch === current.visitEpoch;
}
