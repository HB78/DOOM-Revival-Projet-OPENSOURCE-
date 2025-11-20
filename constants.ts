import { MapData, Enemy } from './types';

export const SCREEN_WIDTH = 640;
export const SCREEN_HEIGHT = 360; // Half-HD for retro feel

// 1: Blue Wall, 2: Red Wall, 3: Green Wall, 4: Elevator/Door, 9: Exit
export const LEVEL_MAP: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 2, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 0, 0, 2, 0, 0, 2, 3, 2, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 0, 2, 2, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 2, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 2, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 4, 1, 1, 1, 1, 1, 1, 9, 1, 1]
];

export const GAME_DATA: MapData = {
  grid: LEVEL_MAP,
  floorColor: '#333333',
  ceilingColor: '#1a1a1a',
  wallTextureColors: {
    1: '#64748b', // Slate
    2: '#b91c1c', // Doom Red
    3: '#15803d', // Slime Green
    4: '#475569', // Metal Door
    9: '#facc15', // Exit Gold
  },
  spawn: {
    x: 3.5,
    y: 3.5,
    dirX: -1,
    dirY: 0,
  }
};

// Initial Enemies
export const INITIAL_ENEMIES: Enemy[] = [
  { id: 'e1', x: 10.5, y: 10.5, texture: 1, alive: true },
  { id: 'e2', x: 7.5, y: 7.5, texture: 1, alive: true },
  { id: 'e3', x: 13.5, y: 4.5, texture: 1, alive: true },
  { id: 'e4', x: 15.5, y: 12.5, texture: 1, alive: true },
];