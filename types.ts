export interface Player {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  planeX: number;
  planeY: number;
  moveSpeed: number;
  rotSpeed: number;
}

export interface GameState {
  health: number;
  armor: number;
  ammo: number;
  kills: number;
  totalEnemies: number;
  hasKey: boolean;
  isGameOver: boolean;
  isVictory: boolean;
}

export enum Screen {
  BOOT = 'BOOT',
  BRIEFING = 'BRIEFING',
  GAME = 'GAME',
  VICTORY = 'VICTORY',
  DEATH = 'DEATH'
}

export interface MapData {
  grid: number[][];
  floorColor: string;
  ceilingColor: string;
  wallTextureColors: Record<number, string>;
  spawn: { x: number, y: number, dirX: number, dirY: number };
}

export interface Enemy {
  id: string;
  x: number;
  y: number;
  texture: number; // Simplified texture ID
  alive: boolean;
  distanceToPlayer?: number;
}