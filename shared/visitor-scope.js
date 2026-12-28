/** A runtime survives return and re-entry. The local generation also identifies an
 * admission before a host epoch exists. Neither field grants host authority. */
export function visitScope({ visitGeneration, visitEpoch }) {
  return { visitGeneration, visitEpoch };
}

export function validVisitScope(value) {
  return Number.isSafeInteger(value?.visitGeneration) && value.visitGeneration >= 0
    && (value.visitEpoch === null || typeof value.visitEpoch === 'string' && value.visitEpoch.length > 0);
}

export function sameVisit(expected, current) {
  return validVisitScope(expected) && expected.visitGeneration === current?.visitGeneration && expected.visitEpoch === current.visitEpoch;
}
