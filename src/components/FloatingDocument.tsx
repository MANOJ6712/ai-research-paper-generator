import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

function Document() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.15;
      groupRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.2) * 0.05;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={1}>
      <group ref={groupRef}>
        {/* Main paper */}
        <RoundedBox args={[2.4, 3.2, 0.05]} radius={0.03} smoothness={4}>
          <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.1} />
        </RoundedBox>

        {/* Text lines on paper */}
        {[-1.0, -0.7, -0.4, -0.1, 0.2, 0.5, 0.8].map((y, i) => (
          <mesh key={i} position={[0, y, 0.03]}>
            <boxGeometry args={[i === 0 ? 1.4 : 1.8, 0.06, 0.01]} />
            <meshStandardMaterial color={i === 0 ? "#F0A500" : "#d0d0d0"} />
          </mesh>
        ))}

        {/* Glow orbs */}
        <mesh position={[1.5, 1.8, 0.5]}>
          <sphereGeometry args={[0.25, 32, 32]} />
          <MeshDistortMaterial color="#F0A500" emissive="#F0A500" emissiveIntensity={0.8} distort={0.4} speed={3} transparent opacity={0.6} />
        </mesh>
        <mesh position={[-1.6, -1.5, 0.8]}>
          <sphereGeometry args={[0.18, 32, 32]} />
          <MeshDistortMaterial color="#58A6FF" emissive="#58A6FF" emissiveIntensity={0.6} distort={0.3} speed={2} transparent opacity={0.5} />
        </mesh>

        {/* Shadow paper behind */}
        <RoundedBox args={[2.4, 3.2, 0.04]} radius={0.03} smoothness={4} position={[0.15, -0.15, -0.15]}>
          <meshStandardMaterial color="#1a1a2e" roughness={0.8} transparent opacity={0.5} />
        </RoundedBox>
      </group>
    </Float>
  );
}

export const FloatingDocument = () => {
  return (
    <div className="w-full h-[400px] md:h-[500px]">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} gl={{ alpha: true }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} color="#F0A500" />
        <directionalLight position={[-3, -2, 4]} intensity={0.4} color="#58A6FF" />
        <pointLight position={[0, 3, 3]} intensity={0.5} color="#ffffff" />
        <Document />
      </Canvas>
    </div>
  );
};
