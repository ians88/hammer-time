// Import and register hammer custom components
import { registerHammerComponents } from "./hammerComponent.js";
import { initializeHammerOutline } from "./hammerOutline.js";
import { debugLog } from "./config.js";

// Register custom components
registerHammerComponents();

// Initialize visual outline system
initializeHammerOutline();

debugLog("[HAMMER DEBUG] Hammer system initialized with custom components!");

// // DEBUG: Block tag inspector (remove this line when done debugging)
// import "./debugBlockTags.js";

