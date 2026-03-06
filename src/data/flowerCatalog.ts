import { useGLTF } from '@react-three/drei'
import type { FlowerAsset } from '../types/flower'

export const flowerCatalog: FlowerAsset[] = [
  // Roses
  {
    id: 'rose-red-01',
    name: 'Red Rose',
    category: 'roses',
    thumbnailUrl: '/flowers/roses/rose-red-01-thumb.png',
    textureUrl: '/flowers/roses/rose-red-01.png',
    modelUrl: '/flowers/roses/rose-red-01.glb',
    naturalScale: [1.2, 1.4],
  },
  {
    id: 'rose-pink-01',
    name: 'Pink Rose',
    category: 'roses',
    thumbnailUrl: '/flowers/roses/rose-pink-01-thumb.png',
    textureUrl: '/flowers/roses/rose-pink-01.png',
    modelUrl: '/flowers/roses/rose-pink-01.glb',
    naturalScale: [1.2, 1.4],
  },
  {
    id: 'rose-white-01',
    name: 'White Rose',
    category: 'roses',
    thumbnailUrl: '/flowers/roses/rose-white-01-thumb.png',
    textureUrl: '/flowers/roses/rose-white-01.png',
    modelUrl: '/flowers/roses/rose-white-01.glb',
    naturalScale: [1.2, 1.4],
  },
  // Tulips
  {
    id: 'tulip-red-01',
    name: 'Red Tulip',
    category: 'tulips',
    thumbnailUrl: '/flowers/tulips/tulip-red-01-thumb.png',
    textureUrl: '/flowers/tulips/tulip-red-01.png',
    modelUrl: '/flowers/tulips/tulip-red-01.glb',
    naturalScale: [0.8, 1.6],
  },
  {
    id: 'tulip-yellow-01',
    name: 'Yellow Tulip',
    category: 'tulips',
    thumbnailUrl: '/flowers/tulips/tulip-yellow-01-thumb.png',
    textureUrl: '/flowers/tulips/tulip-yellow-01.png',
    modelUrl: '/flowers/tulips/tulip-yellow-01.glb',
    naturalScale: [0.8, 1.6],
  },
  {
    id: 'tulip-purple-01',
    name: 'Purple Tulip',
    category: 'tulips',
    thumbnailUrl: '/flowers/tulips/tulip-purple-01-thumb.png',
    textureUrl: '/flowers/tulips/tulip-purple-01.png',
    modelUrl: '/flowers/tulips/tulip-purple-01.glb',
    naturalScale: [0.8, 1.6],
  },
  // Lilies
  {
    id: 'lily-white-01',
    name: 'White Lily',
    category: 'lilies',
    thumbnailUrl: '/flowers/lilies/lily-white-01-thumb.png',
    textureUrl: '/flowers/lilies/lily-white-01.png',
    modelUrl: '/flowers/lilies/lily-white-01.glb',
    naturalScale: [1.4, 1.5],
  },
  {
    id: 'lily-orange-01',
    name: 'Orange Lily',
    category: 'lilies',
    thumbnailUrl: '/flowers/lilies/lily-orange-01-thumb.png',
    textureUrl: '/flowers/lilies/lily-orange-01.png',
    modelUrl: '/flowers/lilies/lily-orange-01.glb',
    naturalScale: [1.4, 1.5],
  },
  {
    id: 'lily-pink-01',
    name: 'Pink Lily',
    category: 'lilies',
    thumbnailUrl: '/flowers/lilies/lily-pink-01-thumb.png',
    textureUrl: '/flowers/lilies/lily-pink-01.png',
    modelUrl: '/flowers/lilies/lily-pink-01.glb',
    naturalScale: [1.4, 1.5],
  },
  // Greenery
  {
    id: 'eucalyptus-01',
    name: 'Eucalyptus',
    category: 'greenery',
    thumbnailUrl: '/flowers/greenery/eucalyptus-01-thumb.png',
    textureUrl: '/flowers/greenery/eucalyptus-01.png',
    modelUrl: '/flowers/greenery/eucalyptus-01.glb',
    naturalScale: [1.0, 1.8],
  },
  {
    id: 'fern-01',
    name: 'Fern Leaf',
    category: 'greenery',
    thumbnailUrl: '/flowers/greenery/fern-01-thumb.png',
    textureUrl: '/flowers/greenery/fern-01.png',
    modelUrl: '/flowers/greenery/fern-01.glb',
    naturalScale: [1.2, 1.6],
  },
  {
    id: 'ivy-01',
    name: 'Ivy Vine',
    category: 'greenery',
    thumbnailUrl: '/flowers/greenery/ivy-01-thumb.png',
    textureUrl: '/flowers/greenery/ivy-01.png',
    modelUrl: '/flowers/greenery/ivy-01.glb',
    naturalScale: [0.8, 1.8],
  },
  // Fillers
  {
    id: 'babys-breath-01',
    name: "Baby's Breath",
    category: 'fillers',
    thumbnailUrl: '/flowers/fillers/babys-breath-01-thumb.png',
    textureUrl: '/flowers/fillers/babys-breath-01.png',
    modelUrl: '/flowers/fillers/babys-breath-01.glb',
    naturalScale: [1.2, 1.2],
  },
  {
    id: 'lavender-01',
    name: 'Lavender',
    category: 'fillers',
    thumbnailUrl: '/flowers/fillers/lavender-01-thumb.png',
    textureUrl: '/flowers/fillers/lavender-01.png',
    modelUrl: '/flowers/fillers/lavender-01.glb',
    naturalScale: [0.6, 1.4],
  },
  {
    id: 'daisy-01',
    name: 'Daisy',
    category: 'fillers',
    thumbnailUrl: '/flowers/fillers/daisy-01-thumb.png',
    textureUrl: '/flowers/fillers/daisy-01.png',
    modelUrl: '/flowers/fillers/daisy-01.glb',
    naturalScale: [1.0, 1.2],
  },
  {
    id: 'sunflower-01',
    name: 'Sunflower',
    category: 'fillers',
    thumbnailUrl: '/flowers/fillers/sunflower-01-thumb.png',
    textureUrl: '/flowers/fillers/sunflower-01.png',
    modelUrl: '/flowers/fillers/sunflower-01.glb',
    naturalScale: [1.3, 1.5],
  },
]

export function getFlowerAsset(assetId: string): FlowerAsset | undefined {
  return flowerCatalog.find((f) => f.id === assetId)
}

export function getFlowersByCategory(category: string): FlowerAsset[] {
  return flowerCatalog.filter((f) => f.category === category)
}

export function preloadAllModels() {
  for (const flower of flowerCatalog) {
    useGLTF.preload(flower.modelUrl)
  }
}
