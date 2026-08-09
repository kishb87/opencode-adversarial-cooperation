import { describe, expect, test } from "bun:test"
import { parseConfig } from "../src/config/schema"
import {
  applyThinkingLevel,
  createThinkingParamsHook,
} from "../src/config/thinking"

describe("thinking configuration", () => {
  test("parses thinking levels per agent", () => {
    const config = parseConfig({
      thinking: {
        critic: "high",
        orchestrator: "medium",
      },
    })

    expect(config.thinking.critic).toBe("high")
    expect(config.thinking.orchestrator).toBe("medium")
    expect(config.thinking.actor).toBeUndefined()
  })

  test("parses and applies max thinking effort", () => {
    const config = parseConfig({
      thinking: {
        critic: "max",
      },
    })
    const options: Record<string, unknown> = {}

    applyThinkingLevel(
      config.thinking.critic,
      { capabilities: { reasoning: true } },
      options
    )

    expect(options).toEqual({ reasoningEffort: "max" })
  })

  test("rejects unsupported thinking levels", () => {
    expect(() =>
      parseConfig({
        thinking: {
          critic: "extreme",
        },
      })
    ).toThrow()
  })

  test("sets reasoningEffort for a reasoning-capable model", () => {
    const options: Record<string, unknown> = {}

    applyThinkingLevel(
      "high",
      { capabilities: { reasoning: true } },
      options
    )

    expect(options).toEqual({ reasoningEffort: "high" })
  })

  test("ignores thinking levels for models without reasoning support", () => {
    const options: Record<string, unknown> = { existing: "value" }

    applyThinkingLevel(
      "high",
      { capabilities: { reasoning: false } },
      options
    )

    expect(options).toEqual({ existing: "value" })
  })

  test("applies the configured level to the matching agent only", async () => {
    const hook = createThinkingParamsHook({
      actor: "low",
      critic: "high",
      orchestrator: undefined,
      architect: undefined,
      researcher: undefined,
    })
    const criticOptions: Record<string, unknown> = {}
    const actorOptions: Record<string, unknown> = {}

    await hook(
      {
        agent: "critic",
        model: { capabilities: { reasoning: true } },
      },
      { options: criticOptions }
    )
    await hook(
      {
        agent: "orchestrator",
        model: { capabilities: { reasoning: true } },
      },
      { options: actorOptions }
    )

    expect(criticOptions).toEqual({ reasoningEffort: "high" })
    expect(actorOptions).toEqual({})
  })
})
