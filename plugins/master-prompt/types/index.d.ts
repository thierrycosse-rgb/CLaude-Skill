export type Limit = { percentUsed: number; resetsAt?: string }

export type Limits = { fiveHour: Limit | null; sevenDay: Limit | null }

export type Status = 'idle' | 'rewriting'

declare module 'claude-code' {
  interface PluginState {
    'master-prompt': { limits: Limits; status: Status }
  }
}
