# Top-Down Tank Shooter — Game Requirements

## Overview
A single-page HTML/JS top-down tank game. The player controls one tank on a 2D battlefield and must destroy enemy bot tanks. All tanks can shoot each other. Last tank standing wins.

---

## 1. Rendering & Canvas

- Use an HTML5 `<canvas>` element as the game surface
- Render at a fixed internal resolution (e.g. 900×700), scaled to fit the browser window
- 60 FPS target using `requestAnimationFrame`
- Camera follows the player tank (viewport scrolls with the player if the map is larger than the screen)

---

## 2. Player Tank

### Movement
- **W / A / S / D** or **Arrow keys** to move (forward/back/strafe or rotate+move)
- Tank body and turret are separate: body rotates with movement direction
- Turret always rotates to face the **mouse cursor**
- Movement speed: ~150 px/s; rotation speed: ~180°/s

### Shooting
- **Left mouse click** fires a bullet from the turret barrel tip
- Fire rate limited to 1 shot per 400 ms (cooldown)
- Bullet travels in the direction the turret is facing
- Visual and audio feedback on fire (muzzle flash, sound optional)

### Health & Death
- Player starts with 3 HP (shown as a health bar on the HUD)
- Death triggers a "Game Over" screen with a restart button
- Brief invincibility frames (~500 ms) after taking a hit

---

## 3. Enemy Bot Tanks

### Spawning
- 4–6 enemy tanks spawn at random positions at game start (not overlapping the player or walls)
- Each bot has a distinct color to differentiate them

### AI Behaviour
- **Patrol state**: Bot moves in a random direction, bouncing off walls
- **Alert state**: Triggered when player enters a ~250 px detection radius — bot turns to face player
- **Attack state**: When bot has line-of-sight to player and is within ~300 px, it fires at the player
- Bots shoot at each other if another tank crosses their line-of-sight while attacking (friendly fire)
- Bot fire rate: 1 shot per 800 ms (slower than player)
- Bots have 2 HP each

### Pathfinding (simple)
- Bots steer around walls using basic obstacle avoidance (raycast left/right and turn away from the nearer wall)
- No full A* required; steering behaviour is sufficient

---

## 4. Bullets

- Bullets are small rectangles or circles (~6 px)
- Travel at ~400 px/s in a straight line
- Disappear on hitting a wall, tank, or after ~1.5 s lifetime
- Deal 1 HP damage to any tank they hit (player or bot)
- Small visual flash/particle on impact
- Player bullets and bot bullets are different colors (e.g. yellow vs red)

---

## 5. Map / Arena

- A tile-based or free-form map with solid wall blocks the player and bots cannot pass through
- Map size: ~1800×1400 (larger than viewport; camera scrolls)
- Include ~15–25 wall/obstacle blocks placed to create cover and interesting lanes
- Walls block bullets (bullets despawn on wall contact)
- Outer boundary walls are always present (tanks can't leave the arena)

---

## 6. HUD (Heads-Up Display)

Always visible, overlaid on canvas:

| Element | Details |
|---|---|
| Player HP bar | Top-left, green bar with numeric label |
| Ammo/cooldown indicator | Small indicator showing when player can fire again |
| Enemy count | "Enemies: N" counter top-right |
| Mini-map | Small 150×120 overview bottom-right showing tank positions |

---

## 7. Game States

| State | Description |
|---|---|
| `MENU` | Title screen with "Start Game" button |
| `PLAYING` | Active gameplay loop |
| `PAUSED` | **Escape** key toggles pause overlay |
| `GAME_OVER` | Player died — show score and "Retry" button |
| `VICTORY` | All enemies destroyed — show win screen and "Play Again" |

---

## 8. Collision Detection

- Axis-Aligned Bounding Box (AABB) for tank-vs-wall and tank-vs-tank collisions
- Circle collision for bullet-vs-tank (bullet radius vs tank half-width)
- Tanks cannot overlap each other or walls
- Push-back resolution: when two tanks collide, separate them along the collision normal

---

## 9. Visual Style

- Dark background (#1a1a2e or similar)
- Tanks drawn as simple geometric shapes (rectangle body + rectangle turret) — no sprites required, but sprite-sheet support is a bonus
- Walls drawn as filled rectangles with a slightly lighter border
- Particle effects: small sparks on bullet impact, brief explosion circle on tank death
- Optional: screen shake on player taking damage

---

## 10. Audio (Optional but Recommended)

Use the Web Audio API (no external files needed):

- Gunshot: short high-frequency burst
- Explosion: low rumble on tank death
- Movement: subtle engine hum while moving (oscillator)

---

## 11. Code Architecture

```
index.html          — canvas + HUD markup
game.js             — main loop, state machine, input handler
tank.js             — Tank class (player + bots share base class)
bullet.js           — Bullet class
map.js              — Wall/tile definitions, collision grid
ai.js               — Bot AI state machine
renderer.js         — All draw calls (separates logic from rendering)
```

- No external libraries or dependencies — pure vanilla HTML/CSS/JS
- Everything in one file is acceptable for a prototype (`<script>` tags in index.html)

---

## 12. Performance Targets

- Smooth 60 FPS with up to 6 bots and ~20 simultaneous bullets
- No memory leaks: bullets and particles are pooled or cleaned up when expired

---

## Out of Scope (for v1)

- Multiplayer / networking
- Power-ups or pickups
- Multiple levels or procedural maps
- Save/load or high-score persistence
- Mobile touch controls
