
export interface Position {
  x: number;
  y: number;
}

export interface GameObject {
  id: string;
  position: Position;
  width: number;
  height: number;
}

export interface Player extends GameObject {
  velocity: { x: number; y: number };
  isJumping: boolean;
  jumpHeight: number;
  z: number; // For jump visualization
}

export interface Food extends GameObject {
  type: 'sweet-potato';
}

export interface Enemy extends GameObject {
  speed: number;
  direction: 'left' | 'right' | 'up' | 'down';
}

export enum GameStatus {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}
