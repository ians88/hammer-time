import { Player, Block, Direction, Vector3, ItemStack } from "@minecraft/server";
import { debugLog, debugWarn } from "./config.js";
import { getBlockGroup } from "./blockGroups.js";
import { HammerTier, canHarvestBlock } from "./hammerTiers.js";

interface Vector3Axis {
    x: number;
    y: number;
    z: number;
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
 * Check if a block can be mined (not air, not unbreakable)
 * @param block - The block to check
 * @returns true if the block can be mined
 */
function canMineBlock(block: Block): boolean {
    // Check if block exists and is not air
    if (!block || block.isAir) {
        return false;
    }
    
    // Check if block is liquid (water, lava)
    if (block.isLiquid) {
        return false;
    }
    
    // Check common unbreakable blocks
    const unbreakableBlocks = [
        "minecraft:bedrock",
        "minecraft:barrier",
        "minecraft:command_block",
        "minecraft:structure_block",
        "minecraft:jigsaw",
        "minecraft:end_portal",
        "minecraft:end_portal_frame",
        "minecraft:end_gateway"
    ];
    
    if (unbreakableBlocks.includes(block.typeId)) {
        return false;
    }
    
    return true;
}

/**
 * Check if two blocks are compatible for mining together in a 3x3 grid
 * Uses the block group system - blocks in the same group can be mined together.
 * Each ore type has its own group, so only matching ores will be mined together.
 * 
 * IMPORTANT: Blocks NOT in any group will never trigger 3x3 mining, even if they're
 * the same type. This prevents the hammer from being overpowered and ensures only
 * explicitly defined block groups can be 3x3 mined.
 * 
 * @param centerBlock - The block the player is actively mining
 * @param targetBlock - The block being checked for compatibility
 * @returns true if the blocks should be mined together
 */
function areBlocksCompatible(centerBlock: Block, targetBlock: Block): boolean {
    const centerType = centerBlock.typeId;
    const targetType = targetBlock.typeId;
    
    // Get the group for both blocks
    const centerGroup = getBlockGroup(centerType);
    const targetGroup = getBlockGroup(targetType);
    
    // If the center block is not in any group, don't do 3x3 mining
    // This ensures only explicitly grouped blocks can use the hammer's 3x3 ability
    if (centerGroup === null) {
        return false;
    }
    
    // If the target block is not in any group, don't mine it
    // This protects ungrouped blocks from being accidentally mined
    if (targetGroup === null) {
        return false;
    }
    
    // Both blocks are in groups - they're compatible if they're in the same group
    // This handles ores (each ore has its own group) and regular blocks alike
    return centerGroup === targetGroup;
}

/**
 * Check if an item has Silk Touch enchantment
 * @param item - The item to check
 * @returns true if the item has Silk Touch
 */
function hasSilkTouch(item: ItemStack | undefined): boolean {
    if (!item) return false;
    
    try {
        const enchantable = item.getComponent("minecraft:enchantable");
        if (!enchantable) return false;
        
        const silkTouch = enchantable.getEnchantment("silk_touch");
        return silkTouch !== undefined;
    } catch (error) {
        debugWarn(`[HAMMER] Error checking Silk Touch: ${error}`);
        return false;
    }
}

/**
 * Damage the hammer item's durability
 * @param player - The player holding the hammer
 * @param amount - Amount of durability to remove (default 1)
 * @returns true if hammer was damaged, false if it broke
 */
function damageHammer(player: Player, amount: number = 1): boolean {
    const inventory = player.getComponent("minecraft:inventory");
    if (!inventory?.container) return false;
    
    const mainhand = inventory.container.getItem(player.selectedSlotIndex);
    if (!mainhand) return false;
    
    const durability = mainhand.getComponent("minecraft:durability");
    if (!durability) return false;
    
    // Apply durability damage
    const newDamage = durability.damage + amount;
    
    if (newDamage >= durability.maxDurability) {
        // Hammer is broken, remove it
        inventory.container.setItem(player.selectedSlotIndex, undefined);
        player.playSound("random.break");
        return false;
    } else {
        // Update durability
        durability.damage = newDamage;
        inventory.container.setItem(player.selectedSlotIndex, mainhand);
        return true;
    }
}

/**
 * Mine all blocks in the 3x3 grid
 * @param player - The player mining
 * @param centerBlock - The center block that was broken
 * @param centerBlockType - The typeId of the center block before it was broken
 * @param hammerTier - The tier of the hammer being used
 * @param itemStack - The hammer item stack
 * @param face - The face of the block that was mined
 */
export function mine3x3Grid(
    player: Player, 
    centerBlock: Block, 
    centerBlockType: string, 
    hammerTier: HammerTier,
    itemStack: ItemStack,
    face: Direction
): void {
    
    // Calculate the 3x3 grid
    const blocksToMine = calculate3x3Grid(centerBlock, face, player);
    
    // Get the center block position for comparison
    const centerPos = centerBlock.location;
    
    // Check if player's hammer has Silk Touch
    const hasSilkTouchEnchant = hasSilkTouch(itemStack);
    
    let blocksMined = 0;
    let blocksSkipped = 0;
    
    // Create a simple object representing the center block for compatibility checking
    const centerBlockForComparison = {
        typeId: centerBlockType
    } as Block;
    
    // Mine each block in the grid
    for (const blockPos of blocksToMine) {
        // Skip the center block (already broken by the player)
        if (blockPos.x === centerPos.x && 
            blockPos.y === centerPos.y && 
            blockPos.z === centerPos.z) {
            continue;
        }
        
        try {
            const block = player.dimension.getBlock(blockPos);
            
            if (block && canMineBlock(block)) {
                // Check if the block is compatible with the center block
                if (areBlocksCompatible(centerBlockForComparison, block)) {
                    // CRITICAL: Check if hammer tier can harvest this block
                    // This prevents stone hammers from getting diamond drops via 3x3 mining
                    if (!canHarvestBlock(hammerTier, block)) {
                        debugLog(`[HAMMER DEBUG] Skipping ${block.typeId} - requires higher tier than ${hammerTier}`);
                        blocksSkipped++;
                        continue;
                    }
                    
                    if (hasSilkTouchEnchant) {
                        // With Silk Touch: spawn the block itself as an item, then remove the block
                        const blockType = block.typeId;
                        
                        // Remove the block without drops
                        player.runCommand(`setblock ${blockPos.x} ${blockPos.y} ${blockPos.z} air`);
                        
                        // Spawn the block as an item at the block's location
                        const spawnPos = { x: blockPos.x + 0.5, y: blockPos.y + 0.5, z: blockPos.z + 0.5 };
                        player.dimension.spawnItem(new ItemStack(blockType, 1), spawnPos);
                    } else {
                        // Without Silk Touch: break normally with drops
                        player.runCommand(`setblock ${blockPos.x} ${blockPos.y} ${blockPos.z} air destroy`);
                    }
                    
                    blocksMined++;
                    
                    // Damage hammer for each additional block mined
                    if (!damageHammer(player, 1)) {
                        // Hammer broke, stop mining
                        break;
                    }
                } else {
                    // Block was skipped (incompatible group or protected block)
                    blocksSkipped++;
                }
            }
        } catch (error) {
            // Block might be in unloaded chunk or invalid position, skip it
            debugWarn(`[HAMMER] Failed to mine block at ${blockPos.x}, ${blockPos.y}, ${blockPos.z}: ${error}`);
        }
    }
    
    if (blocksMined > 0) {
        debugLog(`[HAMMER DEBUG] Mined ${blocksMined} additional blocks in 3x3 grid${hasSilkTouchEnchant ? ' (Silk Touch)' : ''}${blocksSkipped > 0 ? ` (${blocksSkipped} blocks protected)` : ''}`);
    }
}

