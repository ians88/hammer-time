import { Block } from "@minecraft/server";
import { debugWarn } from "./config.js";

/**
 * Hammer tier levels - determines what blocks can be properly harvested
 */
export enum HammerTier {
    STONE = 1,
    COPPER = 1,    // Copper has same tier as stone (can mine stone-tier blocks)
    GOLD = 2,      // Gold has same tier as iron (can mine iron-tier blocks)
    IRON = 2,
    DIAMOND = 3,
    NETHERITE = 3  // Netherite has same tier as diamond (can mine all blocks)
}

/**
 * Tag-based tier requirements for blocks
 * These tags indicate what tool tier is REQUIRED to properly harvest a block
 */
const TIER_TAG_REQUIREMENTS = {
    IRON: "minecraft:iron_tier_destructible",
    DIAMOND: "minecraft:diamond_tier_destructible"
};

/**
 * Check if a hammer tier can properly harvest a block (get drops)
 * Uses the block's tags to determine tier requirements
 * @param hammerTier - The tier of the hammer
 * @param block - The block to check
 * @returns true if the hammer can harvest the block
 */
export function canHarvestBlock(hammerTier: HammerTier, block: Block): boolean {
    try {
        const blockTags = block.getTags();
        
        // Check for diamond tier requirement
        // Blocks with this tag REQUIRE diamond tier to harvest
        if (blockTags.includes(TIER_TAG_REQUIREMENTS.DIAMOND)) {
            return hammerTier >= HammerTier.DIAMOND;
        }
        
        // Check for iron tier requirement
        // Blocks with this tag REQUIRE iron tier or higher to harvest
        if (blockTags.includes(TIER_TAG_REQUIREMENTS.IRON)) {
            return hammerTier >= HammerTier.IRON;
        }
        
        // If block has no special tier requirement tags, any hammer can harvest it
        // This includes stone-tier blocks and non-pickaxe blocks
        return true;
    } catch (error) {
        debugWarn(`[HAMMER] Failed to get tags for block: ${error}`);
        // On error, allow mining to avoid breaking the system
        return true;
    }
}

