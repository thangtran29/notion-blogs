/**
 * CLI Configuration
 * Centralized settings for blog CLI
 */

export interface CliConfig {
  /** Language for generated content (e.g., 'Vietnamese', 'English') */
  language: string;
  /** Number of ideas to generate per request */
  ideasCount: number;
  /** Number of tags to generate per post */
  tagsCount: { min: number; max: number };
}

/** Default configuration */
const defaultConfig: CliConfig = {
  language: 'Vietnamese',
  ideasCount: 5,
  tagsCount: { min: 3, max: 5 },
};

/** Current configuration (can be modified at runtime) */
let currentConfig: CliConfig = { ...defaultConfig };

/** Get current configuration */
export function getConfig(): CliConfig {
  return currentConfig;
}

/** Update configuration */
export function setConfig(partial: Partial<CliConfig>): void {
  currentConfig = { ...currentConfig, ...partial };
}

/** Reset to default configuration */
export function resetConfig(): void {
  currentConfig = { ...defaultConfig };
}
