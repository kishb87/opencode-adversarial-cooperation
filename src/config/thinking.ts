import type { Hooks } from "@opencode-ai/plugin"
import type { TDDConfig } from "./schema"

type ThinkingModel = {
  capabilities: {
    reasoning: boolean
  }
}

type ThinkingParamsInput = {
  agent: string
  model: ThinkingModel
}

type ThinkingParamsOutput = {
  options: Record<string, unknown>
}

/**
 * Apply an agent's configured thinking level only to models that support reasoning.
 * OpenCode uses camelCase provider options such as `reasoningEffort`.
 */
export function applyThinkingLevel(
  thinkingLevel: TDDConfig["thinking"][keyof TDDConfig["thinking"]] | undefined,
  model: ThinkingModel,
  options: Record<string, unknown>
): void {
  if (!thinkingLevel || !model.capabilities.reasoning) return

  options.reasoningEffort = thinkingLevel
}

/**
 * Create the OpenCode hook that applies thinking settings per agent.
 */
export function createThinkingParamsHook(
  thinking: TDDConfig["thinking"]
): NonNullable<Hooks["chat.params"]> {
  return async (input: ThinkingParamsInput, output: ThinkingParamsOutput) => {
    if (!Object.prototype.hasOwnProperty.call(thinking, input.agent)) return

    const thinkingLevel = thinking[
      input.agent as keyof TDDConfig["thinking"]
    ]

    applyThinkingLevel(thinkingLevel, input.model, output.options)
  }
}
