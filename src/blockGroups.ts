/**
 * Block Groups for Hammer 3x3 Mining System
 * 
 * This file defines groups of blocks that can be mined together.
 * When a player mines a block with a hammer, only blocks from the same group
 * will be broken in the 3x3 area. This prevents accidental destruction of
 * decorative blocks like torches, flowers, signs, etc.
 */

/**
 * Define block groups for compatible mining
 * Blocks in the same group can be mined together in a 3x3 pattern
 */
export const BLOCK_GROUPS = {
    // Stone-like blocks (including deepslate, tuff, calcite, dripstone - common underground)
    STONE: [
        // Regular stone variants
        "minecraft:stone",
        "minecraft:cobblestone",
        "minecraft:mossy_cobblestone",
        "minecraft:andesite",
        "minecraft:diorite",
        "minecraft:granite",
        "minecraft:polished_andesite",
        "minecraft:polished_diorite",
        "minecraft:polished_granite",
        "minecraft:infested_stone",
        "minecraft:infested_cobblestone",
        "minecraft:smooth_stone",
        "minecraft:stone_bricks",
        "minecraft:mossy_stone_bricks",
        "minecraft:cracked_stone_bricks",
        "minecraft:chiseled_stone_bricks",
        "minecraft:infested_stone_bricks",
        "minecraft:infested_mossy_stone_bricks",
        "minecraft:infested_cracked_stone_bricks",
        "minecraft:infested_chiseled_stone_bricks",
        // Deepslate variants
        "minecraft:deepslate",
        "minecraft:cobbled_deepslate",
        "minecraft:polished_deepslate",
        "minecraft:deepslate_bricks",
        "minecraft:cracked_deepslate_bricks",
        "minecraft:deepslate_tiles",
        "minecraft:cracked_deepslate_tiles",
        "minecraft:chiseled_deepslate",
        // Tuff variants
        "minecraft:tuff",
        "minecraft:polished_tuff",
        "minecraft:tuff_bricks",
        "minecraft:chiseled_tuff_bricks",
        // Calcite
        "minecraft:calcite",
        // Dripstone
        "minecraft:dripstone_block"
    ],
    
    // Dirt-like blocks
    DIRT: [
        "minecraft:dirt",
        "minecraft:grass_block",
        "minecraft:coarse_dirt",
        "minecraft:podzol",
        "minecraft:mycelium",
        "minecraft:dirt_path",
        "minecraft:farmland",
        "minecraft:rooted_dirt",
        "minecraft:mud",
        "minecraft:muddy_mangrove_roots"
    ],
    
    // Sand-like blocks
    SAND: [
        "minecraft:sand",
        "minecraft:red_sand",
        "minecraft:sandstone",
        "minecraft:red_sandstone",
        "minecraft:cut_sandstone",
        "minecraft:cut_red_sandstone",
        "minecraft:smooth_sandstone",
        "minecraft:smooth_red_sandstone",
        "minecraft:chiseled_sandstone",
        "minecraft:chiseled_red_sandstone"
    ],
    
    // Gravel
    GRAVEL: [
        "minecraft:gravel"
    ],
    
    // Clay
    CLAY: [
        "minecraft:clay"
    ],
    
    // Netherrack-like blocks
    NETHERRACK: [
        "minecraft:netherrack",
        "minecraft:crimson_nylium",
        "minecraft:warped_nylium"
    ],
    
    // Soul soil/sand
    SOUL_SOIL: [
        "minecraft:soul_sand",
        "minecraft:soul_soil"
    ],
    
    // Basalt
    BASALT: [
        "minecraft:basalt",
        "minecraft:smooth_basalt",
        "minecraft:polished_basalt"
    ],
    
    // Blackstone
    BLACKSTONE: [
        "minecraft:blackstone",
        "minecraft:gilded_blackstone",
        "minecraft:polished_blackstone",
        "minecraft:polished_blackstone_bricks",
        "minecraft:cracked_polished_blackstone_bricks",
        "minecraft:chiseled_polished_blackstone"
    ],
    
    // End stone
    END_STONE: [
        "minecraft:end_stone",
        "minecraft:end_stone_bricks"
    ],
    
    // NOTE: Wood blocks are intentionally NOT included in any group.
    // Hammers are for mining, not for chopping wood. Use an axe for that!
    
    // Terracotta
    TERRACOTTA: [
        "minecraft:terracotta",
        "minecraft:white_terracotta",
        "minecraft:orange_terracotta",
        "minecraft:magenta_terracotta",
        "minecraft:light_blue_terracotta",
        "minecraft:yellow_terracotta",
        "minecraft:lime_terracotta",
        "minecraft:pink_terracotta",
        "minecraft:gray_terracotta",
        "minecraft:light_gray_terracotta",
        "minecraft:cyan_terracotta",
        "minecraft:purple_terracotta",
        "minecraft:blue_terracotta",
        "minecraft:brown_terracotta",
        "minecraft:green_terracotta",
        "minecraft:red_terracotta",
        "minecraft:black_terracotta"
    ],
    
    // Concrete
    CONCRETE: [
        "minecraft:white_concrete",
        "minecraft:orange_concrete",
        "minecraft:magenta_concrete",
        "minecraft:light_blue_concrete",
        "minecraft:yellow_concrete",
        "minecraft:lime_concrete",
        "minecraft:pink_concrete",
        "minecraft:gray_concrete",
        "minecraft:light_gray_concrete",
        "minecraft:cyan_concrete",
        "minecraft:purple_concrete",
        "minecraft:blue_concrete",
        "minecraft:brown_concrete",
        "minecraft:green_concrete",
        "minecraft:red_concrete",
        "minecraft:black_concrete"
    ],
    
    // Ice
    ICE: [
        "minecraft:ice",
        "minecraft:packed_ice",
        "minecraft:blue_ice"
    ],
    
    // Snow
    SNOW: [
        "minecraft:snow",
        "minecraft:snow_block",
        "minecraft:powder_snow"
    ],
    
    // Obsidian
    OBSIDIAN: [
        "minecraft:obsidian",
        "minecraft:crying_obsidian"
    ],
    
    // Prismarine
    PRISMARINE: [
        "minecraft:prismarine",
        "minecraft:dark_prismarine",
        "minecraft:prismarine_bricks"
    ],
    
    // Purpur
    PURPUR: [
        "minecraft:purpur_block",
        "minecraft:purpur_pillar"
    ],
    
    // Nether bricks
    NETHER_BRICKS: [
        "minecraft:nether_bricks",
        "minecraft:cracked_nether_bricks",
        "minecraft:chiseled_nether_bricks",
        "minecraft:red_nether_bricks"
    ],
    
    // Quartz
    QUARTZ: [
        "minecraft:quartz_block",
        "minecraft:smooth_quartz",
        "minecraft:quartz_bricks",
        "minecraft:chiseled_quartz_block",
        "minecraft:quartz_pillar"
    ],
    
    // Copper blocks
    COPPER: [
        "minecraft:copper_block",
        "minecraft:exposed_copper",
        "minecraft:weathered_copper",
        "minecraft:oxidized_copper",
        "minecraft:cut_copper",
        "minecraft:exposed_cut_copper",
        "minecraft:weathered_cut_copper",
        "minecraft:oxidized_cut_copper",
        "minecraft:waxed_copper",
        "minecraft:waxed_exposed_copper",
        "minecraft:waxed_weathered_copper",
        "minecraft:waxed_oxidized_copper",
        "minecraft:waxed_cut_copper",
        "minecraft:waxed_exposed_cut_copper",
        "minecraft:waxed_weathered_cut_copper",
        "minecraft:waxed_oxidized_cut_copper"
    ],
    
    // === ORE GROUPS ===
    // Each ore type is its own group to prevent mining different ores together
    
    // Coal ore (overworld and deepslate)
    ORE_COAL: [
        "minecraft:coal_ore",
        "minecraft:deepslate_coal_ore"
    ],
    
    // Iron ore (overworld and deepslate)
    ORE_IRON: [
        "minecraft:iron_ore",
        "minecraft:deepslate_iron_ore"
    ],
    
    // Copper ore (overworld and deepslate)
    ORE_COPPER: [
        "minecraft:copper_ore",
        "minecraft:deepslate_copper_ore"
    ],
    
    // Gold ore (overworld, deepslate, and nether)
    ORE_GOLD: [
        "minecraft:gold_ore",
        "minecraft:deepslate_gold_ore",
        "minecraft:nether_gold_ore"
    ],
    
    // Redstone ore (includes lit variants for both overworld and deepslate)
    ORE_REDSTONE: [
        "minecraft:redstone_ore",
        "minecraft:lit_redstone_ore",
        "minecraft:deepslate_redstone_ore",
        "minecraft:lit_deepslate_redstone_ore"
    ],
    
    // Emerald ore (overworld and deepslate)
    ORE_EMERALD: [
        "minecraft:emerald_ore",
        "minecraft:deepslate_emerald_ore"
    ],
    
    // Lapis ore (overworld and deepslate)
    ORE_LAPIS: [
        "minecraft:lapis_ore",
        "minecraft:deepslate_lapis_ore"
    ],
    
    // Diamond ore (overworld and deepslate)
    ORE_DIAMOND: [
        "minecraft:diamond_ore",
        "minecraft:deepslate_diamond_ore"
    ],
    
    // Nether quartz ore
    ORE_NETHER_QUARTZ: [
        "minecraft:nether_quartz_ore"
    ],
    
    // Ancient debris
    ORE_ANCIENT_DEBRIS: [
        "minecraft:ancient_debris"
    ]
};

/**
 * Get the block group for a given block type
 * @param blockType - The block type ID to check
 * @returns The group name if found, null otherwise
 */
export function getBlockGroup(blockType: string): string | null {
    for (const [groupName, blocks] of Object.entries(BLOCK_GROUPS)) {
        if (blocks.includes(blockType)) {
            return groupName;
        }
    }
    return null;
}

