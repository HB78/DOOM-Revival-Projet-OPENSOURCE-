
import { Player, MapData, Enemy } from '../types';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../constants';

export const renderFrame = (
  ctx: CanvasRenderingContext2D,
  player: Player,
  mapData: MapData,
  enemies: Enemy[],
  zBuffer: number[],
  verticalOffset: number = 0 // New parameter for head bobbing
) => {
  // 1. Draw Floor and Ceiling with offset
  const horizon = SCREEN_HEIGHT / 2 + verticalOffset;
  
  ctx.fillStyle = mapData.ceilingColor;
  ctx.fillRect(0, 0, SCREEN_WIDTH, horizon);
  ctx.fillStyle = mapData.floorColor;
  ctx.fillRect(0, horizon, SCREEN_WIDTH, SCREEN_HEIGHT - horizon);

  // 2. Wall Casting
  for (let x = 0; x < SCREEN_WIDTH; x++) {
    // Calculate ray position and direction
    const cameraX = 2 * x / SCREEN_WIDTH - 1; // x-coordinate in camera space
    const rayDirX = player.dirX + player.planeX * cameraX;
    const rayDirY = player.dirY + player.planeY * cameraX;

    // Which box of the map we're in
    let mapX = Math.floor(player.x);
    let mapY = Math.floor(player.y);

    // Length of ray from current position to next x or y-side
    let sideDistX;
    let sideDistY;

    // Length of ray from one x or y-side to next x or y-side
    const deltaDistX = (rayDirX === 0) ? 1e30 : Math.abs(1 / rayDirX);
    const deltaDistY = (rayDirY === 0) ? 1e30 : Math.abs(1 / rayDirY);

    let perpWallDist;

    // What direction to step in x or y-direction (either +1 or -1)
    let stepX;
    let stepY;

    let hit = 0; // Was there a wall hit?
    let side; // NS or EW wall hit?

    // Calculate step and initial sideDist
    if (rayDirX < 0) {
      stepX = -1;
      sideDistX = (player.x - mapX) * deltaDistX;
    } else {
      stepX = 1;
      sideDistX = (mapX + 1.0 - player.x) * deltaDistX;
    }
    if (rayDirY < 0) {
      stepY = -1;
      sideDistY = (player.y - mapY) * deltaDistY;
    } else {
      stepY = 1;
      sideDistY = (mapY + 1.0 - player.y) * deltaDistY;
    }

    // DDA
    let wallType = 0;
    while (hit === 0) {
      // Jump to next map square, OR in x-direction, OR in y-direction
      if (sideDistX < sideDistY) {
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }
      // Check if ray has hit a wall
      if (mapData.grid[mapY] && mapData.grid[mapY][mapX] > 0) {
        hit = 1;
        wallType = mapData.grid[mapY][mapX];
      }
    }

    // Calculate distance projected on camera direction
    if (side === 0) {
      perpWallDist = (sideDistX - deltaDistX);
    } else {
      perpWallDist = (sideDistY - deltaDistY);
    }

    // Store for sprite casting z-buffer
    zBuffer[x] = perpWallDist;

    // Calculate height of line to draw on screen
    const lineHeight = Math.floor(SCREEN_HEIGHT / perpWallDist);

    // Calculate lowest and highest pixel to fill in current stripe
    // Add verticalOffset to simulate head bobbing / looking up/down
    let drawStart = -lineHeight / 2 + SCREEN_HEIGHT / 2 + verticalOffset;
    if (drawStart < 0) drawStart = 0;
    let drawEnd = lineHeight / 2 + SCREEN_HEIGHT / 2 + verticalOffset;
    if (drawEnd >= SCREEN_HEIGHT) drawEnd = SCREEN_HEIGHT - 1;

    // Choose wall color
    let color = mapData.wallTextureColors[wallType] || '#ff00ff';

    // Apply simple shading for depth perception or side
    if (side === 1) {
       color = darkenColor(color, 30);
    }
    
    // Depth Fog
    if (perpWallDist > 5) {
        color = darkenColor(color, Math.min(60, (perpWallDist - 5) * 5));
    }

    ctx.fillStyle = color;
    ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);
  }

  // 3. Sprite/Enemy Rendering
  enemies.forEach(enemy => {
    enemy.distanceToPlayer = ((player.x - enemy.x) * (player.x - enemy.x) + (player.y - enemy.y) * (player.y - enemy.y));
  });
  
  enemies.sort((a, b) => (b.distanceToPlayer || 0) - (a.distanceToPlayer || 0));

  for(let i = 0; i < enemies.length; i++) {
      if(!enemies[i].alive) continue;
      
      const enemy = enemies[i];
      const spriteX = enemy.x - player.x;
      const spriteY = enemy.y - player.y;

      const invDet = 1.0 / (player.planeX * player.dirY - player.dirX * player.planeY);
      
      const transformX = invDet * (player.dirY * spriteX - player.dirX * spriteY);
      const transformY = invDet * (-player.planeY * spriteX + player.planeX * spriteY);

      const spriteScreenX = Math.floor((SCREEN_WIDTH / 2) * (1 + transformX / transformY));

      const spriteHeight = Math.abs(Math.floor(SCREEN_HEIGHT / transformY));
      
      // Apply offset to sprites too
      let drawStartY = -spriteHeight / 2 + SCREEN_HEIGHT / 2 + verticalOffset; 
      if (drawStartY < 0) drawStartY = 0;
      let drawEndY = spriteHeight / 2 + SCREEN_HEIGHT / 2 + verticalOffset;
      if (drawEndY >= SCREEN_HEIGHT) drawEndY = SCREEN_HEIGHT - 1;

      const spriteWidth = Math.abs(Math.floor(SCREEN_HEIGHT / transformY));
      let drawStartX = -spriteWidth / 2 + spriteScreenX;
      if (drawStartX < 0) drawStartX = 0;
      let drawEndX = spriteWidth / 2 + spriteScreenX;
      if (drawEndX >= SCREEN_WIDTH) drawEndX = SCREEN_WIDTH - 1;

      for(let stripe = Math.floor(drawStartX); stripe < Math.floor(drawEndX); stripe++) {
          if(transformY > 0 && stripe > 0 && stripe < SCREEN_WIDTH && transformY < zBuffer[stripe]) {
             ctx.fillStyle = '#ef4444';
             const w = 1; 
             const h = drawEndY - drawStartY;
             ctx.fillRect(stripe, drawStartY, w, h);
             
             // Eyes (Yellow pixels)
             if (stripe % 10 > 3 && stripe % 10 < 7) {
                 const eyeLevel = drawStartY + (h * 0.3);
                 ctx.fillStyle = '#facc15';
                 ctx.fillRect(stripe, eyeLevel, w, h * 0.1);
             }
          }
      }
  }
};

function darkenColor(color: string, percent: number): string {
    let r = parseInt(color.substring(1, 3), 16);
    let g = parseInt(color.substring(3, 5), 16);
    let b = parseInt(color.substring(5, 7), 16);

    r = Math.floor(r * (100 - percent) / 100);
    g = Math.floor(g * (100 - percent) / 100);
    b = Math.floor(b * (100 - percent) / 100);

    r = (r < 0) ? 0 : r;
    g = (g < 0) ? 0 : g;
    b = (b < 0) ? 0 : b;
    
    const rr = ((r.toString(16).length === 1) ? "0" + r.toString(16) : r.toString(16));
    const gg = ((g.toString(16).length === 1) ? "0" + g.toString(16) : g.toString(16));
    const bb = ((b.toString(16).length === 1) ? "0" + b.toString(16) : b.toString(16));

    return "#" + rr + gg + bb;
}
