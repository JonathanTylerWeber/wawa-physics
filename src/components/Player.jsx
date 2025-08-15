import { PerspectiveCamera, useKeyboardControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { euler, quat, RigidBody, vec3 } from "@react-three/rapier";
import { Controls } from "../App";
import { useRef } from "react";
import { Vector3 } from "three";

const MOVEMENT_SPEED = 5;
const ROTATION_SPEED = 5;
const JUMP_FORCE = 8;

export const Player = () => {
  const rb = useRef();
  const camera = useRef();
  const cameraTarget = useRef(new Vector3(0, 0, 0));

  const [, get] = useKeyboardControls();
  const vel = new Vector3();
  const isInAir = useRef(false);

  useFrame(() => {
    cameraTarget.current.lerp(vec3(rb.current.translation()), 1);
    camera.current.lookAt(cameraTarget.current);

    vel.x = 0;
    vel.y = 0;
    vel.z = 0;

    const rotVel = {
      x: 0,
      y: 0,
      z: 0,
    };

    const curVel = rb.current.linvel();
    if (get()[Controls.forward]) {
      vel.z -= MOVEMENT_SPEED;
    }
    if (get()[Controls.back]) {
      vel.z += MOVEMENT_SPEED;
    }
    if (get()[Controls.left]) {
      rotVel.y += ROTATION_SPEED;
    }
    if (get()[Controls.right]) {
      rotVel.y -= ROTATION_SPEED;
    }
    rb.current.setAngvel(rotVel, true);
    const eulerRot = euler().setFromQuaternion(quat(rb.current.rotation()));
    vel.applyEuler(eulerRot);

    if (get()[Controls.jump] && !isInAir.current) {
      vel.y += JUMP_FORCE;
      isInAir.current = true;
    } else {
      vel.y = curVel.y;
    }

    rb.current.setLinvel(vel, true);
  });

  return (
    <RigidBody
      ref={rb}
      onCollisionEnter={({ other }) => {
        if (other.rigidBodyObject.name === "ground") {
          isInAir.current = false;
        }
      }}
      gravityScale={2.5}
    >
      <PerspectiveCamera makeDefault position={[0, 5, 8]} ref={camera} />
      <mesh position-y={0.5} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="hotpink" />
      </mesh>
    </RigidBody>
  );
};
