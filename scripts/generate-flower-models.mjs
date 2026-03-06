/**
 * Procedurally generates 16 low-poly vertex-colored GLB flower models
 * using @gltf-transform/core (no WebGL needed).
 *
 * Run: node scripts/generate-flower-models.mjs
 */

import { Document, NodeIO } from '@gltf-transform/core'
import { mkdir } from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(__dirname, '..', 'public', 'flowers')

// ── Geometry helpers ──────────────────────────────────────────────

function createCylinderGeometry(radiusTop, radiusBottom, height, segments = 8) {
  const positions = []
  const normals = []
  const indices = []

  // Side vertices
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    // Bottom vertex
    positions.push(cos * radiusBottom, 0, sin * radiusBottom)
    normals.push(cos, 0, sin)

    // Top vertex
    positions.push(cos * radiusTop, height, sin * radiusTop)
    normals.push(cos, 0, sin)
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2
    const b = a + 1
    const c = a + 2
    const d = a + 3
    indices.push(a, c, b, b, c, d)
  }

  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint16Array(indices) }
}

function createSphereGeometry(radius, widthSeg = 8, heightSeg = 6) {
  const positions = []
  const normals = []
  const indices = []

  for (let y = 0; y <= heightSeg; y++) {
    const v = y / heightSeg
    const phi = v * Math.PI
    for (let x = 0; x <= widthSeg; x++) {
      const u = x / widthSeg
      const theta = u * Math.PI * 2

      const nx = Math.sin(phi) * Math.cos(theta)
      const ny = Math.cos(phi)
      const nz = Math.sin(phi) * Math.sin(theta)

      positions.push(nx * radius, ny * radius, nz * radius)
      normals.push(nx, ny, nz)
    }
  }

  for (let y = 0; y < heightSeg; y++) {
    for (let x = 0; x < widthSeg; x++) {
      const a = y * (widthSeg + 1) + x
      const b = a + widthSeg + 1
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }

  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint16Array(indices) }
}

function createEllipsoidGeometry(rx, ry, rz, widthSeg = 8, heightSeg = 6) {
  const sphere = createSphereGeometry(1, widthSeg, heightSeg)
  const pos = sphere.positions
  for (let i = 0; i < pos.length; i += 3) {
    pos[i] *= rx
    pos[i + 1] *= ry
    pos[i + 2] *= rz
  }
  // Recompute normals for ellipsoid
  const nrm = sphere.normals
  for (let i = 0; i < nrm.length; i += 3) {
    const nx = nrm[i] / (rx * rx)
    const ny = nrm[i + 1] / (ry * ry)
    const nz = nrm[i + 2] / (rz * rz)
    const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
    nrm[i] = nx / len
    nrm[i + 1] = ny / len
    nrm[i + 2] = nz / len
  }
  return sphere
}

function createDiscGeometry(radius, segments = 12) {
  const positions = [0, 0, 0]
  const normals = [0, 1, 0]
  const indices = []

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    positions.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
    normals.push(0, 1, 0)
  }

  for (let i = 1; i <= segments; i++) {
    indices.push(0, i, i + 1)
  }

  return { positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint16Array(indices) }
}

// ── Color helpers ─────────────────────────────────────────────────

function fillColor(vertexCount, r, g, b) {
  const colors = new Float32Array(vertexCount * 3)
  for (let i = 0; i < vertexCount; i++) {
    colors[i * 3] = r
    colors[i * 3 + 1] = g
    colors[i * 3 + 2] = b
  }
  return colors
}

function fillColorGradient(vertexCount, positions, baseColor, tipColor, minY, maxY) {
  const colors = new Float32Array(vertexCount * 3)
  const range = maxY - minY || 1
  for (let i = 0; i < vertexCount; i++) {
    const y = positions[i * 3 + 1]
    const t = Math.max(0, Math.min(1, (y - minY) / range))
    colors[i * 3] = baseColor[0] + (tipColor[0] - baseColor[0]) * t
    colors[i * 3 + 1] = baseColor[1] + (tipColor[1] - baseColor[1]) * t
    colors[i * 3 + 2] = baseColor[2] + (tipColor[2] - baseColor[2]) * t
  }
  return colors
}

// ── Mesh building helpers for gltf-transform ──────────────────────

function addMeshToNode(doc, node, geometry, color) {
  const mesh = doc.createMesh()
  const prim = doc.createPrimitive()

  const posAccessor = doc.createAccessor()
    .setType('VEC3')
    .setArray(geometry.positions)
  prim.setAttribute('POSITION', posAccessor)

  const nrmAccessor = doc.createAccessor()
    .setType('VEC3')
    .setArray(geometry.normals)
  prim.setAttribute('NORMAL', nrmAccessor)

  const colorAccessor = doc.createAccessor()
    .setType('VEC3')
    .setArray(color)
  prim.setAttribute('COLOR_0', colorAccessor)

  const idxAccessor = doc.createAccessor()
    .setType('SCALAR')
    .setArray(geometry.indices)
  prim.setIndices(idxAccessor)

  const mat = doc.createMaterial()
    .setBaseColorFactor([1, 1, 1, 1])
    .setMetallicFactor(0)
    .setRoughnessFactor(0.8)
  prim.setMaterial(mat)

  mesh.addPrimitive(prim)
  node.setMesh(mesh)
}

function addPart(doc, parentNode, geometry, colorData, translation, rotation, scale) {
  const childNode = doc.createNode()
  if (translation) childNode.setTranslation(translation)
  if (rotation) childNode.setRotation(rotation)
  if (scale) childNode.setScale(scale)
  addMeshToNode(doc, childNode, geometry, colorData)
  parentNode.addChild(childNode)
  return childNode
}

// Euler XYZ to quaternion
function eulerToQuat(x, y, z) {
  const cx = Math.cos(x / 2), sx = Math.sin(x / 2)
  const cy = Math.cos(y / 2), sy = Math.sin(y / 2)
  const cz = Math.cos(z / 2), sz = Math.sin(z / 2)
  return [
    sx * cy * cz + cx * sy * sz,
    cx * sy * cz - sx * cy * sz,
    cx * cy * sz + sx * sy * cz,
    cx * cy * cz - sx * sy * sz,
  ]
}

// ── Flower builders ───────────────────────────────────────────────

function buildStem(doc, parentNode, height, radius, color) {
  const geom = createCylinderGeometry(radius * 0.7, radius, height, 6)
  const vertexCount = geom.positions.length / 3
  const colors = fillColorGradient(vertexCount, geom.positions, color, [color[0] * 0.7, color[1] * 0.8, color[2] * 0.7], 0, height)
  addPart(doc, parentNode, geom, colors, [0, -height / 2, 0])
}

function buildLeaf(doc, parentNode, position, rotationEuler, size, color) {
  const geom = createEllipsoidGeometry(size * 0.3, size * 0.05, size * 0.8, 6, 4)
  const vertexCount = geom.positions.length / 3
  const colors = fillColor(vertexCount, color[0], color[1], color[2])
  addPart(doc, parentNode, geom, colors, position, eulerToQuat(...rotationEuler), [1, 1, 1])
}

function buildRose(doc, scene, petalColor) {
  const root = doc.createNode('rose')
  scene.addChild(root)

  // Stem
  buildStem(doc, root, 0.8, 0.025, [0.2, 0.45, 0.15])

  // Leaves
  buildLeaf(doc, root, [-0.12, -0.2, 0], [0, 0, 0.4], 0.25, [0.2, 0.5, 0.15])
  buildLeaf(doc, root, [0.12, -0.35, 0], [0, 0, -0.3], 0.22, [0.18, 0.45, 0.12])

  // Concentric petal tiers
  const tiers = [
    { count: 5, radius: 0.12, petalRx: 0.08, petalRy: 0.04, petalRz: 0.1, y: 0.05, tilt: 0.8 },
    { count: 7, radius: 0.08, petalRx: 0.06, petalRy: 0.035, petalRz: 0.08, y: 0.08, tilt: 0.5 },
    { count: 5, radius: 0.04, petalRx: 0.04, petalRy: 0.03, petalRz: 0.06, y: 0.1, tilt: 0.2 },
  ]

  for (const tier of tiers) {
    for (let i = 0; i < tier.count; i++) {
      const angle = (i / tier.count) * Math.PI * 2
      const x = Math.cos(angle) * tier.radius
      const z = Math.sin(angle) * tier.radius
      const geom = createEllipsoidGeometry(tier.petalRx, tier.petalRy, tier.petalRz, 6, 4)
      const vertexCount = geom.positions.length / 3
      const shade = 0.85 + Math.random() * 0.15
      const colors = fillColor(vertexCount, petalColor[0] * shade, petalColor[1] * shade, petalColor[2] * shade)
      addPart(doc, root, geom, colors,
        [x, tier.y, z],
        eulerToQuat(tier.tilt * Math.cos(angle), 0, tier.tilt * Math.sin(angle))
      )
    }
  }

  // Center bud
  const budGeom = createSphereGeometry(0.03, 6, 4)
  const budVerts = budGeom.positions.length / 3
  const budColors = fillColor(budVerts, petalColor[0] * 0.7, petalColor[1] * 0.5, petalColor[2] * 0.5)
  addPart(doc, root, budGeom, budColors, [0, 0.12, 0])
}

function buildTulip(doc, scene, petalColor) {
  const root = doc.createNode('tulip')
  scene.addChild(root)

  // Stem
  buildStem(doc, root, 0.9, 0.02, [0.2, 0.5, 0.15])

  // Single leaf
  buildLeaf(doc, root, [0.08, -0.3, 0], [0, 0, -0.6], 0.35, [0.2, 0.5, 0.15])

  // Cup-shaped petals (6 petals arranged radially, curving inward)
  const petalCount = 6
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2
    const geom = createEllipsoidGeometry(0.06, 0.12, 0.04, 6, 5)
    const vertexCount = geom.positions.length / 3
    const shade = 0.9 + Math.random() * 0.1
    const colors = fillColor(vertexCount, petalColor[0] * shade, petalColor[1] * shade, petalColor[2] * shade)
    const r = 0.05
    addPart(doc, root, geom, colors,
      [Math.cos(angle) * r, 0.08, Math.sin(angle) * r],
      eulerToQuat(0.3 * Math.cos(angle), angle, 0.3 * Math.sin(angle))
    )
  }
}

function buildLily(doc, scene, petalColor) {
  const root = doc.createNode('lily')
  scene.addChild(root)

  // Stem
  buildStem(doc, root, 0.85, 0.022, [0.2, 0.45, 0.12])

  // Leaves
  buildLeaf(doc, root, [-0.1, -0.25, 0.03], [0.1, 0, 0.5], 0.3, [0.2, 0.5, 0.12])

  // 6 star-shaped recurved petals
  const petalCount = 6
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2
    const geom = createEllipsoidGeometry(0.04, 0.015, 0.15, 6, 5)
    const vertexCount = geom.positions.length / 3
    const shade = 0.9 + Math.random() * 0.1
    const colors = fillColor(vertexCount, petalColor[0] * shade, petalColor[1] * shade, petalColor[2] * shade)
    addPart(doc, root, geom, colors,
      [Math.cos(angle) * 0.04, 0.05, Math.sin(angle) * 0.04],
      eulerToQuat(0.7 * Math.cos(angle), angle, 0.7 * Math.sin(angle))
    )
  }

  // Stamens (thin cylinders sticking up from center)
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + 0.3
    const geom = createCylinderGeometry(0.003, 0.004, 0.1, 4)
    const vertexCount = geom.positions.length / 3
    const colors = fillColor(vertexCount, 0.9, 0.8, 0.3)
    addPart(doc, root, geom, colors,
      [Math.cos(angle) * 0.015, 0.05, Math.sin(angle) * 0.015],
      eulerToQuat(0.15 * Math.cos(angle), 0, 0.15 * Math.sin(angle))
    )
  }
}

function buildEucalyptus(doc, scene) {
  const root = doc.createNode('eucalyptus')
  scene.addChild(root)

  // Main stem
  buildStem(doc, root, 1.0, 0.018, [0.25, 0.4, 0.2])

  // Alternating oval leaves along the stem
  const leafCount = 8
  for (let i = 0; i < leafCount; i++) {
    const t = i / leafCount
    const y = -0.4 + t * 0.9
    const side = i % 2 === 0 ? 1 : -1
    const size = 0.15 + (1 - t) * 0.08
    const geom = createEllipsoidGeometry(size * 0.5, size * 0.08, size * 0.35, 6, 4)
    const vertexCount = geom.positions.length / 3
    const green = 0.4 + t * 0.2
    const colors = fillColor(vertexCount, 0.3 * (0.8 + t * 0.2), green, 0.25)
    addPart(doc, root, geom, colors,
      [side * 0.08, y, 0],
      eulerToQuat(0, 0, side * 0.5)
    )
  }
}

function buildFern(doc, scene) {
  const root = doc.createNode('fern')
  scene.addChild(root)

  // Stem
  buildStem(doc, root, 0.9, 0.015, [0.15, 0.35, 0.1])

  // Frond leaves (small paired leaflets)
  const pairs = 10
  for (let i = 0; i < pairs; i++) {
    const t = i / pairs
    const y = -0.3 + t * 0.85
    const size = 0.05 + (1 - Math.abs(t - 0.5) * 2) * 0.06

    for (const side of [-1, 1]) {
      const geom = createEllipsoidGeometry(size * 0.8, size * 0.1, size * 0.4, 5, 3)
      const vertexCount = geom.positions.length / 3
      const colors = fillColor(vertexCount, 0.15, 0.4 + t * 0.15, 0.1)
      addPart(doc, root, geom, colors,
        [side * (0.04 + size * 0.4), y, 0],
        eulerToQuat(0, 0, side * 0.6)
      )
    }
  }
}

function buildIvy(doc, scene) {
  const root = doc.createNode('ivy')
  scene.addChild(root)

  // Curving vine stem
  buildStem(doc, root, 1.0, 0.012, [0.2, 0.35, 0.12])

  // Heart-shaped leaves (approximated as overlapping ellipsoids)
  const leafCount = 6
  for (let i = 0; i < leafCount; i++) {
    const t = i / leafCount
    const y = -0.35 + t * 0.9
    const side = i % 2 === 0 ? 1 : -1
    const xOffset = side * (0.06 + Math.sin(t * Math.PI) * 0.04)

    // Main leaf lobe
    const geom = createEllipsoidGeometry(0.06, 0.015, 0.07, 6, 4)
    const vertexCount = geom.positions.length / 3
    const colors = fillColor(vertexCount, 0.12, 0.38 + t * 0.1, 0.08)
    addPart(doc, root, geom, colors,
      [xOffset, y, 0.01],
      eulerToQuat(0.2, 0, side * 0.4)
    )
  }
}

function buildBabysBreath(doc, scene) {
  const root = doc.createNode('babys-breath')
  scene.addChild(root)

  // Thin main stem
  buildStem(doc, root, 0.7, 0.01, [0.25, 0.4, 0.18])

  // Branching sub-stems with tiny flower clusters
  const branches = 12
  for (let i = 0; i < branches; i++) {
    const t = 0.3 + (i / branches) * 0.7
    const y = -0.3 + t * 0.8
    const angle = (i * 137.5 * Math.PI) / 180 // golden angle
    const spreadRadius = 0.05 + t * 0.12

    // Tiny branch
    const branchGeom = createCylinderGeometry(0.002, 0.003, 0.08, 4)
    const bVerts = branchGeom.positions.length / 3
    const bColors = fillColor(bVerts, 0.25, 0.42, 0.2)
    addPart(doc, root, branchGeom, bColors,
      [Math.cos(angle) * spreadRadius * 0.3, y, Math.sin(angle) * spreadRadius * 0.3],
      eulerToQuat(Math.cos(angle) * 0.6, 0, Math.sin(angle) * 0.6)
    )

    // Tiny flower (small sphere)
    const flowerGeom = createSphereGeometry(0.015, 4, 3)
    const fVerts = flowerGeom.positions.length / 3
    const fColors = fillColor(fVerts, 0.95, 0.95, 0.92)
    addPart(doc, root, flowerGeom, fColors,
      [Math.cos(angle) * spreadRadius, y + 0.04, Math.sin(angle) * spreadRadius]
    )
  }
}

function buildLavender(doc, scene) {
  const root = doc.createNode('lavender')
  scene.addChild(root)

  // Stem
  buildStem(doc, root, 0.8, 0.012, [0.2, 0.4, 0.15])

  // Flower spike (stacked small ellipsoids)
  const buds = 10
  for (let i = 0; i < buds; i++) {
    const t = i / buds
    const y = 0.02 + t * 0.2
    const radius = 0.025 * (1 - t * 0.3)
    const angle = t * Math.PI * 3
    const geom = createEllipsoidGeometry(radius, radius * 0.8, radius, 5, 3)
    const vertexCount = geom.positions.length / 3
    const purple = 0.45 + t * 0.15
    const colors = fillColor(vertexCount, 0.5, 0.3, purple + Math.random() * 0.1)
    addPart(doc, root, geom, colors,
      [Math.cos(angle) * 0.005, y, Math.sin(angle) * 0.005]
    )
  }

  // Narrow leaves
  buildLeaf(doc, root, [-0.05, -0.3, 0], [0, 0, 0.3], 0.2, [0.3, 0.45, 0.2])
  buildLeaf(doc, root, [0.04, -0.35, 0], [0, 0, -0.25], 0.18, [0.28, 0.42, 0.18])
}

function buildDaisy(doc, scene) {
  const root = doc.createNode('daisy')
  scene.addChild(root)

  // Stem
  buildStem(doc, root, 0.7, 0.015, [0.2, 0.45, 0.12])

  // Leaves
  buildLeaf(doc, root, [-0.08, -0.2, 0], [0, 0, 0.4], 0.2, [0.2, 0.48, 0.12])

  // White petals radiating from center
  const petalCount = 12
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2
    const geom = createEllipsoidGeometry(0.02, 0.008, 0.07, 5, 3)
    const vertexCount = geom.positions.length / 3
    const colors = fillColor(vertexCount, 0.95, 0.95, 0.9)
    addPart(doc, root, geom, colors,
      [Math.cos(angle) * 0.04, 0.03, Math.sin(angle) * 0.04],
      eulerToQuat(0.8 * Math.cos(angle), angle, 0.8 * Math.sin(angle))
    )
  }

  // Yellow center disc
  const centerGeom = createSphereGeometry(0.035, 6, 4)
  const cVerts = centerGeom.positions.length / 3
  const cColors = fillColor(cVerts, 0.95, 0.85, 0.2)
  addPart(doc, root, centerGeom, cColors, [0, 0.04, 0])
}

function buildSunflower(doc, scene) {
  const root = doc.createNode('sunflower')
  scene.addChild(root)

  // Thick stem
  buildStem(doc, root, 0.85, 0.03, [0.2, 0.4, 0.1])

  // Big leaf
  buildLeaf(doc, root, [-0.15, -0.2, 0.02], [0, 0, 0.5], 0.35, [0.2, 0.45, 0.1])
  buildLeaf(doc, root, [0.12, -0.35, -0.02], [0, 0, -0.4], 0.3, [0.18, 0.42, 0.08])

  // Large yellow petals
  const petalCount = 16
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2
    const geom = createEllipsoidGeometry(0.03, 0.01, 0.1, 5, 3)
    const vertexCount = geom.positions.length / 3
    const shade = 0.9 + Math.random() * 0.1
    const colors = fillColor(vertexCount, 0.95 * shade, 0.8 * shade, 0.1)
    addPart(doc, root, geom, colors,
      [Math.cos(angle) * 0.06, 0.03, Math.sin(angle) * 0.06],
      eulerToQuat(0.7 * Math.cos(angle), angle, 0.7 * Math.sin(angle))
    )
  }

  // Dark brown center
  const centerGeom = createSphereGeometry(0.06, 8, 6)
  const cVerts = centerGeom.positions.length / 3
  const cColors = fillColor(cVerts, 0.3, 0.18, 0.05)
  addPart(doc, root, centerGeom, cColors, [0, 0.04, 0])
}

// ── Main ──────────────────────────────────────────────────────────

const flowers = [
  { id: 'rose-red-01', category: 'roses', builder: (d, s) => buildRose(d, s, [0.8, 0.15, 0.15]) },
  { id: 'rose-pink-01', category: 'roses', builder: (d, s) => buildRose(d, s, [0.9, 0.5, 0.6]) },
  { id: 'rose-white-01', category: 'roses', builder: (d, s) => buildRose(d, s, [0.95, 0.92, 0.88]) },
  { id: 'tulip-red-01', category: 'tulips', builder: (d, s) => buildTulip(d, s, [0.85, 0.12, 0.1]) },
  { id: 'tulip-yellow-01', category: 'tulips', builder: (d, s) => buildTulip(d, s, [0.95, 0.85, 0.15]) },
  { id: 'tulip-purple-01', category: 'tulips', builder: (d, s) => buildTulip(d, s, [0.55, 0.2, 0.65]) },
  { id: 'lily-white-01', category: 'lilies', builder: (d, s) => buildLily(d, s, [0.95, 0.93, 0.88]) },
  { id: 'lily-orange-01', category: 'lilies', builder: (d, s) => buildLily(d, s, [0.95, 0.55, 0.15]) },
  { id: 'lily-pink-01', category: 'lilies', builder: (d, s) => buildLily(d, s, [0.9, 0.55, 0.65]) },
  { id: 'eucalyptus-01', category: 'greenery', builder: buildEucalyptus },
  { id: 'fern-01', category: 'greenery', builder: buildFern },
  { id: 'ivy-01', category: 'greenery', builder: buildIvy },
  { id: 'babys-breath-01', category: 'fillers', builder: buildBabysBreath },
  { id: 'lavender-01', category: 'fillers', builder: buildLavender },
  { id: 'daisy-01', category: 'fillers', builder: buildDaisy },
  { id: 'sunflower-01', category: 'fillers', builder: buildSunflower },
]

const io = new NodeIO()

for (const flower of flowers) {
  const doc = new Document()
  const buffer = doc.createBuffer()
  const scene = doc.createScene()

  flower.builder(doc, scene)

  // Assign all accessors to the buffer
  for (const accessor of doc.getRoot().listAccessors()) {
    accessor.setBuffer(buffer)
  }

  const outDir = join(OUT_DIR, flower.category)
  await mkdir(outDir, { recursive: true })
  const outPath = join(outDir, `${flower.id}.glb`)
  await io.write(outPath, doc)
  console.log(`  ✓ ${outPath}`)
}

console.log(`\nGenerated ${flowers.length} GLB models.`)
