import { useMemo } from 'react'
import { useBouquetStore } from '../../store/bouquetStore'
import { FlowerBillboard } from './FlowerBillboard'

export function BouquetGroup() {
  const flowers = useBouquetStore((s) => s.flowers)

  const sorted = useMemo(
    () => [...flowers].sort((a, b) => a.layerIndex - b.layerIndex),
    [flowers]
  )

  return (
    <group>
      {sorted.map((flower) => (
        <FlowerBillboard key={flower.instanceId} flower={flower} />
      ))}
    </group>
  )
}
