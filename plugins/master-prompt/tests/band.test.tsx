import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'master-prompt',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 4,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 4 },
    view: {},
  },
} as const

const LIMITS = [
  { kind: 'five_hour', percentUsed: 37.5, resetsAt: '2026-12-15T16:00:00Z' },
  { kind: 'seven_day', percentUsed: 80, resetsAt: '2026-12-21T09:00:00Z' },
]

test('the band shows what is left of both windows, on every surface', async ($, on) => {
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: LIMITS } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    const ring = async (key: string) => JSON.stringify(await ui.find({ key }))
    expect(await ring('5 h')).toMatch(/63 %/)
    expect(await ring('7 j')).toMatch(/20 %/)
    expect(await ui.find({ type: 'Text', text: /↻ (lun|mar|mer|jeu|ven|sam|dim)\. \d\d:\d\d/ })).toBeDefined()
    await ui.unmount()
  }
})

test('the bar has no Master Prompt button any more', async ($, on) => {
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: LIMITS } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Button' })).toBeUndefined()
    await ui.unmount()
  }
})
