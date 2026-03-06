export function layerToZ(layerIndex: number): number {
  return layerIndex * 0.1
}

export function zToLayer(z: number): number {
  return Math.round(z / 0.1)
}
