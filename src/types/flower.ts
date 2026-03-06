export interface FlowerAsset {
  id: string
  name: string
  category: string
  thumbnailUrl: string
  textureUrl: string
  modelUrl: string
  naturalScale: [number, number]
}

export interface FlowerInstance {
  instanceId: string
  assetId: string
  position: [number, number, number]
  rotation: [number, number, number]
  scale: number
  layerIndex: number
}

export interface Category {
  id: string
  name: string
  icon: string
}
