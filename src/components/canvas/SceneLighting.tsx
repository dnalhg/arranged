export function SceneLighting() {
  return (
    <>
      {/* Ambient fill */}
      <ambientLight intensity={0.5} />
      {/* Key light */}
      <directionalLight position={[5, 8, 5]} intensity={1.0} castShadow={false} />
      {/* Fill light */}
      <directionalLight position={[-4, 3, 2]} intensity={0.4} />
      {/* Rim light */}
      <directionalLight position={[0, -2, -5]} intensity={0.3} />
    </>
  )
}
