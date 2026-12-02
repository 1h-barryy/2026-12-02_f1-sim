import { Canvas } from "@react-three/fiber";
export function World() {
  return (
    <Canvas>
      <ambientLight intensity={2} />
      <mesh>
        <boxGeometry />
        <meshStandardMaterial color="grey" />
      </mesh>
    </Canvas>
  );
}
