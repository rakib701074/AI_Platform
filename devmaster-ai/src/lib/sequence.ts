export type FlowMode = 'roundtrip' | 'oneway'

// Order in which the packet visits node indexes.
// roundtrip: 0..n-1 then back n-2..0 (request, then response). oneway: 0..n-1.
export function buildSequence(n: number, mode: FlowMode): number[] {
  const fwd = Array.from({ length: n }, (_, i) => i)
  return mode === 'roundtrip' ? [...fwd, ...fwd.slice(0, -1).reverse()] : fwd
}
