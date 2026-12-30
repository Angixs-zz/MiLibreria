import { useEffect, useRef } from 'react'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { getPlaceholderTexture, type BookTextureSet } from './bookTextures'

export function BookBody({
  textures,
  thickness,
  height,
  depth,
  highlighted,
  selected,
  castShadow,
}: {
  textures: BookTextureSet
  thickness: number
  height: number
  depth: number
  highlighted?: boolean
  selected?: boolean
  castShadow?: boolean
}) {
  const placeholder = getPlaceholderTexture()
  const coverMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const backMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const spineMatRef = useRef<THREE.MeshStandardMaterial>(null)

  const coverMap = textures.cover ?? placeholder
  const backMap = textures.back ?? placeholder

  useEffect(() => {
    if (coverMatRef.current) {
      coverMatRef.current.map = coverMap
      coverMatRef.current.needsUpdate = true
    }
    if (backMatRef.current) {
      backMatRef.current.map = backMap
      backMatRef.current.needsUpdate = true
    }
    if (spineMatRef.current) {
      spineMatRef.current.map = textures.spine
      spineMatRef.current.needsUpdate = true
    }
  }, [coverMap, backMap, textures.spine])

  return (
    <mesh castShadow={castShadow} receiveShadow>
      <boxGeometry args={[thickness, height, depth]} />
      <meshStandardMaterial
        ref={coverMatRef}
        attach="material-0"
        map={coverMap}
        color={textures.cover ? '#ffffff' : textures.accent}
        roughness={0.54}
        metalness={0.04}
      />
      <meshStandardMaterial
        ref={backMatRef}
        attach="material-1"
        map={backMap}
        color={textures.back ? '#ffffff' : textures.accent}
        roughness={0.62}
        metalness={0.03}
      />
      <meshStandardMaterial attach="material-2" map={textures.pages} color="#f2eadb" roughness={0.92} metalness={0} />
      <meshStandardMaterial attach="material-3" map={textures.pages} color="#e8ddc8" roughness={0.92} metalness={0} />
      <meshStandardMaterial
        ref={spineMatRef}
        attach="material-4"
        map={textures.spine}
        roughness={0.52}
        metalness={0.05}
      />
      <meshStandardMaterial attach="material-5" map={textures.pages} color="#efe5d2" roughness={0.92} metalness={0} />
      {highlighted && <Edges color={selected ? '#ffe0a8' : '#f2cf9a'} threshold={15} />}
    </mesh>
  )
}
