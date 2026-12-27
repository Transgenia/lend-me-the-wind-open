// A browser's frame timestamp describes the start of a frame. A click
// handled during that frame can be slightly newer than its timestamp.
export function flightIndex(frame, start, tickSeconds, sampleCount) {
  const elapsed = Math.max(0, frame - start)
  return Math.min(sampleCount - 1, Math.floor(elapsed / (tickSeconds * 1000)))
}
