import { useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

// 3D is used here because DEPTH is the concept: each running function call is a frame stacked on the one that called it.
function Label({ text }: { text: string }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96
    const g = c.getContext('2d')!
    g.fillStyle = 'rgba(0,0,0,0.0)'; g.fillRect(0, 0, 512, 96)
    g.fillStyle = '#ffffff'; g.font = '600 46px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text + '()', 256, 50, 480)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
  }, [text])
  useEffect(() => () => tex.dispose(), [tex])
  return <sprite position={[0, 0, 0.9]} scale={[2.6, 0.5, 1]}><spriteMaterial map={tex} transparent depthTest={false} /></sprite>
}

export default function StackScene({ frames }: { frames: string[] }) {
  const h = 0.9
  return (
    <Canvas camera={{ position: [4, 3.5, 7], fov: 45 }} dpr={[1, 2]}>
      <color attach="background" args={['#070b1e']} />
      <ambientLight intensity={0.8} /><pointLight position={[5, 8, 6]} intensity={90} />
      <gridHelper args={[10, 10, '#26307a', '#161c45']} position={[0, -0.5, 0]} />
      {frames.map((f, i) => (
        <group key={f + i} position={[0, i * (h + 0.1), 0]}>
          <mesh><boxGeometry args={[2.8, h, 1.6]} /><meshStandardMaterial color={i === frames.length - 1 ? '#34d399' : '#7c5cff'} emissive={i === frames.length - 1 ? '#34d399' : '#4f3fd0'} emissiveIntensity={i === frames.length - 1 ? 0.6 : 0.2} /></mesh>
          <Label text={f} />
        </group>
      ))}
      <OrbitControls enableDamping minDistance={4} maxDistance={20} target={[0, Math.max(frames.length, 1) * 0.5, 0]} />
    </Canvas>
  )
}
