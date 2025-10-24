import { world, system, ItemCustomComponent, GameMode, Direction } from "@minecraft/server";
import { debugLog } from "./config.js";
import { HammerTier } from "./hammerTiers.js";
import { mine3x3Grid } from "./hammerMining.js";

const RAYCAST_DISTANCE = 8; // Maximum distance to detect blocks
const HAMMER_TAG = "hammer_time:hammer"; // Tag for all hammer items

// Store the face information for each player before they break a block
const playerBreakFaceCache = new Map<string, Direction>();

/**
 * Create a custom component for a hammer with a specific tier
 * @param tier - The tier of the hammer
 * @returns The custom component
 */
function createHammerComponent(tier: HammerTier): ItemCustomComponent {
    return {
        onMineBlock(event) {
            const { block, source, minedBlockPermutation, itemStack } = event;
            
            // Ensure the source is a player
            if (!source.typeId.includes("player")) {
                return;
            }
            
            // Cast to Player after validation
            const player = source as any;
            
            // Check if player is in creative mode (creative players don't need hammer functionality)
            if (player.getGameMode && player.getGameMode() === GameMode.Creative) {
                return;
            }
            
            // Get the cached face from before the block was broken
            let face: Direction = playerBreakFaceCache.get(player.id) || Direction.Up;
            debugLog(`[HAMMER DEBUG] Using cached face: ${face}`);
            
            // Clear the cache for this player
            playerBreakFaceCache.delete(player.id);
            
            // Log the block being mined for debugging
            try {
                const blockTags = block.getTags();
                const tagsList = blockTags.join(", ");
                debugLog(`[HAMMER DEBUG] Breaking ${minedBlockPermutation.type.id} with tags: ${tagsList}`);
            } catch (error) {
                debugLog(`[HAMMER DEBUG] Breaking ${minedBlockPermutation.type.id}`);
            }
            
            // Trigger 3x3 mining with the hammer's tier and the cached face
            mine3x3Grid(
                player,
                block,
                minedBlockPermutation.type.id,
                tier,
                itemStack,
                face
            );
        }
    };
}

/**
 * Calculate the face from player position (fallback method)
 * @param player - The player mining
 * @param block - The block being mined
 * @returns The calculated face
 */
function calculateFaceFromPlayer(player: any, block: any): Direction {
    const blockPos = block.location;
    const playerPos = player.location;
    
    const dx = blockPos.x - playerPos.x;
    const dy = blockPos.y - (playerPos.y + 1.62); // Player eye height
    const dz = blockPos.z - playerPos.z;
    
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const absDz = Math.abs(dz);
    
    if (absDy > absDx && absDy > absDz) {
        return dy > 0 ? Direction.Down : Direction.Up;
    } else if (absDx > absDz) {
        return dx > 0 ? Direction.West : Direction.East;
    } else {
        return dz > 0 ? Direction.North : Direction.South;
    }
}

/**
 * Check if an item is a hammer by checking for the hammer tag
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
 * Initialize the face caching system
 * This must run BEFORE blocks are broken to capture the correct face
 */
function initializeFaceCaching(): void {
    world.beforeEvents.playerBreakBlock.subscribe((event) => {
        const player = event.player;
        
        // Check if player is holding a hammer
        const inventory = player.getComponent("minecraft:inventory");
        const mainhand = inventory?.container?.getItem(player.selectedSlotIndex);
        
        if (!mainhand || !isHammer(mainhand)) {
            return;
        }
        
        // Get the target block and face BEFORE it breaks using raycast
        try {
            const raycastResult = player.getBlockFromViewDirection({
                maxDistance: RAYCAST_DISTANCE
            });
            
            if (raycastResult && raycastResult.face !== undefined) {
                playerBreakFaceCache.set(player.id, raycastResult.face);
                debugLog(`[HAMMER DEBUG] Cached face for player: ${raycastResult.face}`);
            } else {
                // Fallback: calculate from player position
                const face = calculateFaceFromPlayer(player, event.block);
                playerBreakFaceCache.set(player.id, face);
                debugLog(`[HAMMER DEBUG] Cached fallback face: ${face}`);
            }
        } catch (error) {
            // Fallback: calculate from player position
            const face = calculateFaceFromPlayer(player, event.block);
            playerBreakFaceCache.set(player.id, face);
            debugLog(`[HAMMER DEBUG] Raycast failed, cached fallback face: ${face}`);
        }
    });
}

/**
 * Register all hammer custom components
 */
export function registerHammerComponents(): void {
    system.beforeEvents.startup.subscribe(({ itemComponentRegistry }) => {
        // Register a component for each hammer tier
        itemComponentRegistry.registerCustomComponent(
            "hammer_time:stone_hammer",
            createHammerComponent(HammerTier.STONE)
        );
        
        itemComponentRegistry.registerCustomComponent(
            "hammer_time:copper_hammer",
            createHammerComponent(HammerTier.COPPER)
        );
        
        itemComponentRegistry.registerCustomComponent(
            "hammer_time:gold_hammer",
            createHammerComponent(HammerTier.GOLD)
        );
        
        itemComponentRegistry.registerCustomComponent(
            "hammer_time:iron_hammer",
            createHammerComponent(HammerTier.IRON)
        );
        
        itemComponentRegistry.registerCustomComponent(
            "hammer_time:diamond_hammer",
            createHammerComponent(HammerTier.DIAMOND)
        );
        
        itemComponentRegistry.registerCustomComponent(
            "hammer_time:netherite_hammer",
            createHammerComponent(HammerTier.NETHERITE)
        );
        
        debugLog("[HAMMER DEBUG] Custom hammer components registered!");
    });
    
    // Initialize the face caching system
    initializeFaceCaching();
    debugLog("[HAMMER DEBUG] Face caching system initialized!");
}

