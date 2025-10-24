# Building the Hammer Addon

## Development Build
For development with debug logging enabled:
```bash
npm run build
```

This will compile the TypeScript files with `DEBUG_MODE = true`, enabling all console.log statements for debugging.

## Production Build (Recommended for Release)
For production/release with debug logging disabled:
```bash
npm run build:prod
```

This will:
1. Generate `src/config.ts` with `DEBUG_MODE = false` based on `NODE_ENV=production`
2. Compile the TypeScript files with the production config
3. Result in zero debug logging in the final build

**Always use `build:prod` when preparing the addon for distribution!**

## Watch Mode
For automatic recompilation during development:
```bash
npm run watch
```

This runs the normal build (with debug logging) and watches for file changes.

## Debug Mode
Debug mode is controlled by the `NODE_ENV` environment variable:
- **Development builds** (`npm run build`): `NODE_ENV` is unset → `DEBUG_MODE = true` → Debug logging **enabled**
- **Production builds** (`npm run build:prod`): `NODE_ENV=production` → `DEBUG_MODE = false` → Debug logging **disabled**

The `scripts/prebuild.js` script auto-generates `src/config.ts` with the appropriate `DEBUG_MODE` value before TypeScript compilation, so the constant is baked in at build time.

All debug logging functions (`debugLog`, `debugWarn`) will only output when `DEBUG_MODE` is true.

## What Gets Logged
When debug mode is enabled, you'll see:
- `[HAMMER DEBUG] Hammer script loaded successfully!` - On initialization
- `[HAMMER DEBUG] Mined X additional blocks in 3x3 grid` - When mining with hammer
- `[HAMMER DEBUG] Raycast failed, using fallback face detection` - When raycast fallback is used
- `[HAMMER DEBUG] Visual outline system initialized!` - When outline system starts
- `[HAMMER DEBUG] 3x3 mining system initialized!` - When mining system starts
- `[HAMMER] Failed to mine block at X, Y, Z` - When block mining fails (warnings)

In production builds, none of these messages will appear.

