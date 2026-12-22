import type { AgentDefinition } from "./types";

/**
 * Claude Code. The launcher's original (and until multi-agent support, only)
 * target. Its capability set is the baseline the others are measured against —
 * everything here was built directly against Claude Code's protocols.
 */
export const claudeAgent: AgentDefinition = {
  id: "claude",
  label: "Claude Code",
  defaultBinary: "claude",

  flags: [
    {
      name: "--dangerously-skip-permissions",
      label: "Skip Permissions",
      description: "Skip the permission prompt for tool use (use with caution)",
    },
    {
      name: "--verbose",
      label: "Verbose Output",
      description: "Enable verbose logging output",
    },
    {
      name: "--remote-control",
      label: "Remote Control",
      description:
        "Connect the session to claude.ai/code and the Claude mobile app, as if you typed /rc the moment it started. On by default.",
      defaultEnabled: true,
    },
  ],

  quickFlag: "--dangerously-skip-permissions",

  // Read from the installed CLI's own model catalog on 2026-09-22
  // (`~/.claude/cache/model-catalog/*.json`, fetched by this machine's `claude`
  // same day). `claude-opus-5-5` now ships in the catalog's "main" section
  // ahead of Opus 5, and the fetched state has `selection_source:
  // "global_default"` pointing at it — Anthropic's own default moved off
  // Opus 5. Full ids rather than aliases so a project pins the model it was
  // set to. Opus 5 itself was removed from the picker on 2026-09-27
  // (superseded by Opus 5.5); existing projects pinned to it are migrated
  // to Opus 5.5 in useProjects. Sonnet 5 was removed the same way on
  // 2026-09-28 in favor of Sonnet 5.5. Haiku 4.5 was replaced by Haiku 5.5
  // on 2026-10-08 (`claude-haiku-5-5` is in the same catalog). On 2026-12-21
  // the catalog gained Opus 5.6, Sonnet 5.6 and Fable 5.2; the picker keeps
  // only the latest of each family and useProjects migrates older pins.
  models: [
    { value: "claude-opus-5-6", label: "Opus 5.6" },
    { value: "claude-sonnet-5-6", label: "Sonnet 5.6 (default)" },
    { value: "claude-fable-5-2", label: "Fable 5.2" },
    { value: "claude-haiku-5-5", label: "Haiku 5.5" },
    { value: "", label: "CLI default (no --model flag)" },
  ],

  defaultModel: "claude-sonnet-5-6",

  buildModelFlag(model) {
    return model ? `--model=${model}` : null;
  },

  // `claude --help` on 2.1.281: `--effort <level>` takes low, medium, high,
  // xhigh, max. An unknown value only warns and falls back to the default.
  // Per-model support is not checked here, so the list is not filtered by model.
  efforts: [
    { value: "", label: "Claude Code config default (no override)" },
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "xhigh", label: "Extra high" },
    { value: "max", label: "Max" },
  ],

  // Medium unless Settings says otherwise. This does override a user-scope
  // `effortLevel` in ~/.claude/settings.json, which is the point: the launcher
  // owns the default so every model starts at the same level. Pick "Claude Code
  // config default" in Settings to hand control back to settings.json.
  defaultEffort: "medium",

  // `=` form for the same reason as buildModelFlag: is_safe_flag wants one
  // `--name=value` argv entry, and a bare value after `--effort` would be a
  // second entry.
  buildEffortFlag(effort) {
    return effort ? `--effort=${effort}` : null;
  },

  // None. Claude Code's only hidden subcommand, `claude remote-control`, is a
  // headless bridge *host* for driving sessions from claude.ai — not a coding
  // session. It rejects --model, --verbose and --dangerously-skip-permissions,
  // so the launcher could never have combined it with its own flags. Remote
  // Control is the `--remote-control` session flag above instead.
  subcommand: null,

  clearCommand: "/clear",

  buildRenameCommand(name) {
    return `/rename ${name}`;
  },

  capabilities: {
    chimes: true,
    modelInTitle: true,
    ideHooks: true,
    osc9Status: false,
    notifyHook: false, // uses the richer Stop/Notification hooks instead
    claudeRendererEnv: true,
    modelSniffing: true,
  },
};
