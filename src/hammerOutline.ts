import { world, system, Player, Block, Dimension, Direction, Vector3 } from "@minecraft/server";
import { getBlockGroup } from "./blockGroups.js";

const HAMMER_TAG = "hammer_time:hammer"; // Tag for all hammer items
const RAYCAST_DISTANCE = 8; // Maximum distance to detect blocks (increased to exceed Minecraft's reach)
const OUTLINE_PARTICLE = "hammer_time:hammer_outline"; // Particle for visual outline
const PARTICLES_PER_EDGE = 4; // Number of particles per edge for outline

interface TargetBlockInfo {
    block: Block;
    face: Direction;
    faceLocation: Vector3;
}

interface Vector3Axis {
    x: number;
    y: number;
    z: number;
}

/**
 * Performs a raycast from the player's view to find the block they're looking at
 * @param player - The player to raycast from
 * @returns Object with block location and face, or null if no block found
 */
function getTargetBlock(player: Player): TargetBlockInfo | null {
    // Raycast from player's head in their view direction
    const raycastResult = player.getBlockFromViewDirection({
        maxDistance: RAYCAST_DISTANCE
    });
    
    if (raycastResult) {
        return {
            block: raycastResult.block,
            face: raycastResult.face,
            faceLocation: raycastResult.faceLocation
        };
    }
    
    return null;
}

/**
 * Calculate the 3x3 grid of blocks to be mined based on the target block and face
 * @param targetBlock - The block being targeted
 * @param face - The face of the block being hit
 * @param player - The player for orientation reference
 * @returns Array of block locations in the 3x3 grid
 */
function calculate3x3Grid(targetBlock: Block, face: Direction, player: Player): Vector3[] {
    const centerPos = targetBlock.location;
    const blocks: Vector3[] = [];
    
    // Determine the two axes perpendicular to the hit face
    let axis1: Vector3Axis;
    let axis2: Vector3Axis;
    
    switch (face) {
        case Direction.Up:
        case Direction.Down:
            // Mining horizontally - use X and Z axes
            axis1 = { x: 1, y: 0, z: 0 };
            axis2 = { x: 0, y: 0, z: 1 };
            break;
            
        case Direction.North:
        case Direction.South:
            // Mining on vertical North/South face - use X and Y axes
            axis1 = { x: 1, y: 0, z: 0 };
            axis2 = { x: 0, y: 1, z: 0 };
            break;
            
        case Direction.East:
        case Direction.West:
            // Mining on vertical East/West face - use Z and Y axes
            axis1 = { x: 0, y: 0, z: 1 };
            axis2 = { x: 0, y: 1, z: 0 };
            break;
    }
    
    // Create 3x3 grid centered on target block
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const blockPos: Vector3 = {
                x: centerPos.x + (axis1.x * i) + (axis2.x * j),
                y: centerPos.y + (axis1.y * i) + (axis2.y * j),
                z: centerPos.z + (axis1.z * i) + (axis2.z * j)
            };
            blocks.push(blockPos);
        }
    }
    
    return blocks;
}

/**
 * Spawn particles around the outer perimeter of the 3x3 grid
 * @param blocks - Array of block positions in the 3x3 grid
 * @param face - The face to draw the outline on
 * @param dimension - The dimension to spawn particles in
 */
function spawnGridOutline(blocks: Vector3[], face: Direction, dimension: Dimension): void {
    // Find the bounding box of the 3x3 grid
    const minX = Math.min(...blocks.map(b => b.x));
    const maxX = Math.max(...blocks.map(b => b.x));
    const minY = Math.min(...blocks.map(b => b.y));
    const maxY = Math.max(...blocks.map(b => b.y));
    const minZ = Math.min(...blocks.map(b => b.z));
    const maxZ = Math.max(...blocks.map(b => b.z));
    
    const particles: Vector3[] = [];
    const gridSize = 3; // 3x3 grid
    const step = 1 / PARTICLES_PER_EDGE;
    
    // Draw particles along the outer perimeter based on the face
    switch (face) {
        case Direction.Up:
            // Top face - draw rectangle on top of the 3x3 area
            const topY = maxY + 1.01;
            // Draw 4 edges of the rectangle
            for (let i = 0; i <= gridSize * PARTICLES_PER_EDGE; i++) {
                const t = i * step;
                particles.push(
                    { x: minX + t, y: topY, z: minZ },           // Bottom edge
                    { x: minX + t, y: topY, z: maxZ + 1 },       // Top edge
                    { x: minX, y: topY, z: minZ + t },           // Left edge
                    { x: maxX + 1, y: topY, z: minZ + t }        // Right edge
                );
            }
            break;
            
        case Direction.Down:
            // Bottom face - draw rectangle on bottom of the 3x3 area
            const bottomY = minY - 0.01;
            for (let i = 0; i <= gridSize * PARTICLES_PER_EDGE; i++) {
                const t = i * step;
                particles.push(
                    { x: minX + t, y: bottomY, z: minZ },
                    { x: minX + t, y: bottomY, z: maxZ + 1 },
                    { x: minX, y: bottomY, z: minZ + t },
                    { x: maxX + 1, y: bottomY, z: minZ + t }
                );
            }
            break;
            
        case Direction.North:
            // North face (negative Z) - draw rectangle on north side
            const northZ = minZ - 0.01;
            for (let i = 0; i <= gridSize * PARTICLES_PER_EDGE; i++) {
                const t = i * step;
                particles.push(
                    { x: minX + t, y: minY, z: northZ },         // Bottom edge
                    { x: minX + t, y: maxY + 1, z: northZ },     // Top edge
                    { x: minX, y: minY + t, z: northZ },         // Left edge
                    { x: maxX + 1, y: minY + t, z: northZ }      // Right edge
                );
            }
            break;
            
        case Direction.South:
            // South face (positive Z) - draw rectangle on south side
            const southZ = maxZ + 1.01;
            for (let i = 0; i <= gridSize * PARTICLES_PER_EDGE; i++) {
                const t = i * step;
                particles.push(
                    { x: minX + t, y: minY, z: southZ },
                    { x: minX + t, y: maxY + 1, z: southZ },
                    { x: minX, y: minY + t, z: southZ },
                    { x: maxX + 1, y: minY + t, z: southZ }
                );
            }
            break;
            
        case Direction.West:
            // West face (negative X) - draw rectangle on west side
            const westX = minX - 0.01;
            for (let i = 0; i <= gridSize * PARTICLES_PER_EDGE; i++) {
                const t = i * step;
                particles.push(
                    { x: westX, y: minY + t, z: minZ },
                    { x: westX, y: minY + t, z: maxZ + 1 },
                    { x: westX, y: minY, z: minZ + t },
                    { x: westX, y: maxY + 1, z: minZ + t }
                );
            }
            break;
            
        case Direction.East:
            // East face (positive X) - draw rectangle on east side
            const eastX = maxX + 1.01;
            for (let i = 0; i <= gridSize * PARTICLES_PER_EDGE; i++) {
                const t = i * step;
                particles.push(
                    { x: eastX, y: minY + t, z: minZ },
                    { x: eastX, y: minY + t, z: maxZ + 1 },
                    { x: eastX, y: minY, z: minZ + t },
                    { x: eastX, y: maxY + 1, z: minZ + t }
                );
            }
            break;
    }
    
    // Spawn all particles
    for (const particlePos of particles) {
        try {
            dimension.spawnParticle(OUTLINE_PARTICLE, particlePos);
        } catch (error) {
            // Particle spawning can fail if location is invalid
        }
    }
}

/**
 * Check if an item is a hammer by checking for the hammer tag
 * @param itemStack - The item to check
 * @returns true if the item has the hammer tag
 */
function isHammer(itemStack: any): boolean {
    if (!itemStack) return false;
    try {
        return itemStack.hasTag(HAMMER_TAG);
    } catch {
        return false;
    }
}

/**
 * Main tick function that handles the visual outline display
 */
function handleHammerOutline(): void {
    // Get all players
    const players = world.getAllPlayers();
    
    for (const player of players) {
        // Check if player is holding any hammer
        const inventory = player.getComponent("minecraft:inventory");
        const mainhand = inventory?.container?.getItem(player.selectedSlotIndex);
        
        if (mainhand && isHammer(mainhand)) {
            // Player is holding hammer, show outline
            const targetInfo = getTargetBlock(player);
            
            if (targetInfo) {
                // Check if the target block is in a group (will trigger 3x3 mining)
                const centerBlockGroup = getBlockGroup(targetInfo.block.typeId);
                
                // Only show outline if the block is in a group
                if (centerBlockGroup !== null) {
                    const blocksToMine = calculate3x3Grid(
                        targetInfo.block,
                        targetInfo.face,
                        player
                    );
                    
                    // Draw outline around the entire 3x3 grid perimeter
                    spawnGridOutline(blocksToMine, targetInfo.face, player.dimension);
                }
            }
        }
    }
}

/**
 * Initialize the hammer outline system
 */
export function initializeHammerOutline(): void {
    // Run the outline handler every 5 ticks (0.25 seconds) for smooth visuals without lag
    system.runInterval(() => {
        handleHammerOutline();
    }, 5);
}

