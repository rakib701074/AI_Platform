import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

export interface FlowNode { title: string; color: string }

export interface FlowSceneProps {
  nodes: FlowNode[]
  sequence: number[]        // node indexes the packet visits, in order
  responseFrom?: number     // sequence index from which the packet is "returning" (green)
  step: number
  playing: boolean
  speed: number
  onAdvance: () => void
  selected: number          // highlighted node
  onSelect: (nodeIndex: number) => void
  height?: string
  layout?: 'line' | 'arc'   // 'arc' spreads many nodes on a rising half-circle (project lifecycle)
  colors?: string[]        // optional per-node colour override (e.g. progress)
}

const positionsFor = (n: number, layout: 'line' | 'arc' = 'line'): [number, number, number][] =>
  layout === 'arc'
    ? Array.from({ length: n }, (_, i) => { const a = (i / (n - 1)) * 1.5 * Math.PI - 0.75 * Math.PI; return [Math.sin(a) * 8, -1.8 + (i / (n - 1)) * 3.6, 4 - Math.cos(a) * 6] as [number, number, number] })
    : Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 2, Math.sin(i * 1.1) * 1.4, Math.cos(i * 0.9) * 1.2])

function Packet({ pos, p }: { pos: [number, number, number][]; p: Pick<FlowSceneProps, 'sequence' | 'step' | 'playing' | 'speed' | 'onAdvance' | 'responseFrom'> }) {
  const ref = useRef<THREE.Mesh>(null)
  const t = useRef(0)
  const last = useRef(p.step)
  useFrame((_, dt) => {
    if (last.current !== p.step) { last.current = p.step; t.current = 0 }
    const from = p.sequence[p.step]
    const to = p.sequence[Math.min(p.step + 1, p.sequence.length - 1)]
    if (p.playing && p.step < p.sequence.length - 1) {
      t.current += dt * p.speed * 0.6
      if (t.current >= 1) { t.current = 0; p.onAdvance() }
    } else if (p.playing) {
      // reached the end of the sequence while playing: let the owner loop
      t.current += dt * p.speed * 0.6
      if (t.current >= 1) { t.current = 0; p.onAdvance() }
    }
    if (ref.current) {
      ref.current.position.lerpVectors(new THREE.Vector3(...pos[from]), new THREE.Vector3(...pos[to]), Math.min(t.current, 1))
      ref.current.position.y += 0.9 + Math.sin(performance.now() / 250) * 0.08
    }
  })
  const back = p.responseFrom !== undefined && p.step >= p.responseFrom
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.22, 24, 24]} />
      <meshStandardMaterial color={back ? '#34d399' : '#f472b6'} emissive={back ? '#34d399' : '#f472b6'} emissiveIntensity={1.2} />
    </mesh>
  )
}

// Label drawn to a canvas texture and shown as a sprite (stays inside WebGL; no DOM overlay to unmount).
function NodeLabel({ text, highlight }: { text: string; highlight: boolean }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96
    const g = c.getContext('2d')!
    g.fillStyle = highlight ? '#ffffff' : 'rgba(0,0,0,0.75)'
    g.beginPath(); g.roundRect(4, 8, 504, 80, 16); g.fill()
    g.fillStyle = highlight ? '#000000' : '#ffffff'
    g.font = '600 44px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText(text, 256, 50, 480)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [text, highlight])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <sprite position={[0, -1.05, 0]} scale={[3.2, 0.6, 1]}>
      <spriteMaterial map={tex} transparent depthTest={false} />
    </sprite>
  )
}

function NodeBox({ node, position, active, selected, onClick }: { node: FlowNode; position: [number, number, number]; active: boolean; selected: boolean; onClick: () => void }) {
  const mesh = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => { if (mesh.current && active) mesh.current.rotation.y += dt * 1.5 })
  return (
    <group position={position}>
      <mesh ref={mesh} onClick={(e) => { e.stopPropagation(); onClick() }}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = 'auto' }}
        scale={active || selected ? 1.25 : 1}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={node.color} emissive={node.color} emissiveIntensity={active ? 0.8 : selected ? 0.5 : 0.12} roughness={0.35} metalness={0.3} />
      </mesh>
      <NodeLabel text={node.title} highlight={active || selected} />
    </group>
  )
}

export default function FlowScene(props: FlowSceneProps) {
  const n = props.nodes.length
  const pos = useMemo(() => positionsFor(n, props.layout), [n, props.layout])
  const pts = useMemo(() => pos.map((p) => new THREE.Vector3(...p)), [pos])
  const activeNode = props.sequence[props.step]
  return (
    <Canvas camera={{ position: props.layout === 'arc' ? [0, 4, 20] : [0, 3, 6 + n * 1], fov: 50 }} dpr={[1, 2]} style={props.height ? { height: props.height } : undefined}>
      <color attach="background" args={['#070b1e']} />
      <ambientLight intensity={0.7} />
      <pointLight position={[0, 8, 6]} intensity={80} />
      <Line points={pts} color="#4f5fb8" lineWidth={2} dashed dashSize={0.3} gapSize={0.2} />
      {props.nodes.map((node, i) => (
        <NodeBox key={node.title + i} node={props.colors?.[i] ? { ...node, color: props.colors[i] } : node} position={pos[i]} active={activeNode === i} selected={props.selected === i} onClick={() => props.onSelect(i)} />
      ))}
      <Packet pos={pos} p={props} />
      <gridHelper args={[30, 30, '#26307a', '#161c45']} position={[0, -2.2, 0]} />
      <OrbitControls enableDamping minDistance={4} maxDistance={28} />
    </Canvas>
  )
}
