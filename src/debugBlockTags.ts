/**
 * DEBUG TOOL: Block Tag Inspector
 * 
 * This file outputs the tags of the block the player is looking at.
 * Hold a stick and the tags will continuously display in chat.
 * 
 * TO REMOVE: Delete this file and remove the import from main.ts
 */

import { world, system, Player } from "@minecraft/server";

const DEBUG_ITEM = "minecraft:stick"; // Change this to whatever item you want to use
const RAYCAST_DISTANCE = 8;

/**
 * Get the block the player is looking at
 */
function getTargetBlock(player: Player) {
    const raycastResult = player.getBlockFromViewDirection({
        maxDistance: RAYCAST_DISTANCE
    });
    
    return raycastResult ? raycastResult.block : null;
}

/**
 * Debug function that runs every tick to show block tags
 */
function debugBlockTags(): void {
    const players = world.getAllPlayers();
    
    for (const player of players) {
        // Check if player is holding the debug item
        const inventory = player.getComponent("minecraft:inventory");
        const mainhand = inventory?.container?.getItem(player.selectedSlotIndex);
        
        if (mainhand?.typeId === DEBUG_ITEM) {
            const block = getTargetBlock(player);
            
            if (block) {
                try {
                    const blockTags = block.getTags();
                    const tagsList = blockTags.length > 0 ? blockTags.join(", ") : "NO TAGS";
                    
                    // Display in action bar (above hotbar)
                    player.onScreenDisplay.setActionBar(
                        `§e${block.typeId}\n§7Tags: §f${tagsList}`
                    );
                } catch (error) {
                    player.onScreenDisplay.setActionBar(
                        `§c${block.typeId}\n§7Error getting tags: ${error}`
                    );
                }
            } else {
                player.onScreenDisplay.setActionBar("§7Not looking at a block");
            }
        }
    }
}

// Run every 10 ticks (0.5 seconds) to avoid spam
system.runInterval(() => {
    debugBlockTags();
}, 10);

console.warn("[DEBUG] Block Tag Inspector loaded! Hold a stick and look at blocks to see their tags.");

