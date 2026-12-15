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
    expect(await ui.find({ key: 'master' })).toBeDefined()
    const ring = async (key: string) => JSON.stringify(await ui.find({ key }))
    expect(await ring('5 h')).toMatch(/63 %/)
    expect(await ring('7 j')).toMatch(/20 %/)
    expect(await ui.find({ type: 'Text', text: /↻ (lun|mar|mer|jeu|ven|sam|dim)\. \d\d:\d\d/ })).toBeDefined()
    await ui.unmount()
  }
})

test('the button rewrites the draft with Haiku and sends it', async ($, on) => {
  const sent: string[] = []
  const asked: { model: string; system?: unknown }[] = []
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: [] } }))
  on('prompt.read', () => ({ value: { text: 'fais un résumé du contrat', cursor: 0 } }))
  on('model.complete', (_, e) => {
    asked.push({ model: e.model, system: e.system })
    return {
      value: {
      isAnswered: true as const,
      text: 'Rôle : juriste\nÀ livrer : un résumé',
      usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
      model: 'claude-haiku',
      },
    }
  })
  on('prompt.fill', () => ({ isFilled: true, cursor: 0 }))
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.submit', (_, e) => {
    sent.push(e.text)
    return { text: e.text }
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'master' })

  expect(asked[0]?.model).toBe('haiku')
  expect(String(asked[0]?.system)).toMatch(/prompt d'expert/)
  expect(sent).toEqual(['Rôle : juriste\nÀ livrer : un résumé'])
  await ui.unmount()
})

test('an empty box sends nothing', async ($, on) => {
  const sent: string[] = []
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.read', () => ({ value: { text: '   ', cursor: 0 } }))
  on('prompt.submit', (_, e) => {
    sent.push(e.text)
    return { text: e.text }
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'master' })
  expect(sent).toEqual([])
  await ui.unmount()
})
