import { publicEnv } from "../public-env.ts";

// Set the three public build values before vinext or cf loads local dotenv files.
// Explicit shell values take precedence over the production defaults.
Object.assign(process.env, publicEnv);
