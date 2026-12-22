/** Shape of /room/room.json, written by room-src/room.py. Positions use three.js axes, in metres. */
export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];
export type HotspotId =
  | "monitor" | "network" | "loss" | "webcam" | "rig" | "certs" | "robot" | "note" | "lamp";

export interface Pose {
  pos: Vec3;
  quat: Quat;
}

export interface Screen extends Pose {
  w: number;
  h: number;
}

export interface RoomManifest {
  aspect: number;
  /** Vertical field of view in degrees, for a frame of `aspect`. */
  vfov: number;
  /** Camera from the chair (first) to the monitor (last), at FILM_FPS. */
  path: Pose[];
  screens: { os: Screen; loss: Screen };
  /** Neural network nodes, one array per layer. */
  net: Vec3[][];
  fans: (Pose & { r: number; color: string })[];
  bulbs: Vec3[];
  eyes: Vec3[];
  detections: { label: string; center: Vec3; w: number; h: number; color: string }[];
  /** size is width, height, depth. */
  hotspots: Record<HotspotId, { center: Vec3; size: Vec3; name: string }>;
}

export const FILM_FPS = 30;
