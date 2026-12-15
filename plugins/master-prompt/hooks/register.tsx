import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

import type { Limit, Limits, Status } from '../types'

const limitsAtom = atom(
  { plugin: 'master-prompt', key: 'limits' } as const,
  { fiveHour: null, sevenDay: null } as Limits,
)
const statusAtom = atom({ plugin: 'master-prompt', key: 'status' } as const, 'idle' as Status)

export const SYSTEM = `Réécris la demande en prompt d'expert, dans sa langue, sans changer ce que
la personne veut et sans rien inventer. Structure-la ainsi :
- Rôle : l'expert le plus adapté à la demande ;
- Contexte et but : pour qui, pourquoi ;
- Public : à qui s'adresse le résultat ;
- À livrer : la forme, la longueur, le format attendus ;
- Contraintes : ce qu'il faut respecter ou éviter ;
- Étapes : seulement si l'ordre compte.
Si une information manque, écris [à préciser : …] au lieu de l'inventer.
Réponds uniquement avec le prompt réécrit.`

/** Keeps the 5-hour and 7-day windows of what the last response reported. */
export function toLimits(rateLimits: readonly SessionRateLimit[]): Limits {
  const pick = (kind: string): Limit | null => {
    const found = rateLimits.find(r => r.kind === kind)
    if (found === undefined) return null
    return found.resetsAt === undefined
      ? { percentUsed: found.percentUsed }
      : { percentUsed: found.percentUsed, resetsAt: found.resetsAt }
  }
  return { fiveHour: pick('five_hour'), sevenDay: pick('seven_day') }
}

/** Percent left, 0 to 100, rounded. */
export function percentLeft(limit: Limit): number {
  return Math.max(0, Math.min(100, Math.round(100 - limit.percentUsed)))
}

const DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']

/** "14:30" for the 5-hour window, "lun. 14:30" for the 7-day one, local time. */
export function formatReset(iso: string | undefined, withDay: boolean): string {
  if (iso === undefined) return 'remise à zéro inconnue'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'remise à zéro inconnue'
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  const time = `${hh}:${mm}`
  return withDay ? `${DAYS[date.getDay()]} ${time}` : time
}

function ringColor(left: number): string {
  if (left <= 10) return '#d9534f'
  if (left <= 30) return '#e0a030'
  return '#3fa66b'
}

function ringSvg(left: number): string {
  const r = 9
  const c = 2 * Math.PI * r
  const filled = (c * left) / 100
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">` +
    `<circle cx="12" cy="12" r="${r}" fill="none" stroke="#8884" stroke-width="3"/>` +
    `<circle cx="12" cy="12" r="${r}" fill="none" stroke="${ringColor(left)}" stroke-width="3" ` +
    `stroke-linecap="round" stroke-dasharray="${filled.toFixed(2)} ${c.toFixed(2)}" ` +
    `transform="rotate(-90 12 12)"/></svg>`
  )
}

async function refreshLimits($: EngineInterface, rateLimits?: readonly SessionRateLimit[]) {
  const windows = rateLimits ?? (await $.session.usage()).rateLimits
  await update($, limitsAtom, () => toLimits(windows))
}

async function masterPrompt($: EngineInterface) {
  if ((await read($, statusAtom)) === 'rewriting') return
  const { text } = await $.prompt.read()
  const draft = text.trim()
  if (draft === '') {
    $.ui.toast('Master Prompt : la zone de saisie est vide.')
    return
  }

  await update($, statusAtom, () => 'rewriting' as Status)
  try {
    const result = await $.model.complete({
      model: 'haiku',
      system: SYSTEM,
      prompt: draft,
      maxTokens: 2048,
    })
    if (!result.isAnswered || result.text.trim() === '') {
      const why = result.isAnswered ? 'réponse vide' : result.reason
      $.ui.toast(`Master Prompt : réécriture impossible (${why}). Rien n'a été envoyé.`)
      return
    }
    await $.prompt.fill({ text: '', mode: 'replace' })
    await $.prompt.submit({
      text: result.text.trim(),
      asUser: true,
      consent: 'Clic sur le bouton Master Prompt',
    })
  } catch (error) {
    $.ui.toast(`Master Prompt : erreur (${String(error)}). Rien n'a été envoyé.`)
  } finally {
    await update($, statusAtom, () => 'idle' as Status)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await refreshLimits($)
    return result
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await refreshLimits($, e.rateLimits)
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    await refreshLimits($)
    return result
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)

    const limits = await read($, limitsAtom)
    const status = await read($, statusAtom)
    const ui = $.ui.resolve(e)
    const { Box, Button, Text, Progress } = ui
    const isDesktop = e.surface === 'desktop'

    const ring = (name: string, limit: Limit | null, withDay: boolean) => {
      if (limit === null) {
        return (
          <Box key={name} flexDirection="row" gap={1} alignItems="center">
            <Text dimColor>{name} : en attente d'une réponse</Text>
          </Box>
        )
      }
      const left = percentLeft(limit)
      const reset = formatReset(limit.resetsAt, withDay)
      const label = `${name} : ${left} % restant, remise à zéro ${reset}`
      if (isDesktop && 'Svg' in ui) {
        const { Svg } = ui
        return (
          <Box key={name} flexDirection="row" gap={1} alignItems="center">
            <Svg source={ringSvg(left)} alt={label} width={24} height={24} />
            <Text>
              {name} {left} %
            </Text>
            <Text dimColor>↻ {reset}</Text>
          </Box>
        )
      }
      return (
        <Box key={name} flexDirection="row" gap={1} alignItems="center">
          <Box width={18}>
            <Progress
              label={name}
              value={left}
              max={100}
              valueText={`${left} %`}
              color={ringColor(left)}
            />
          </Box>
          <Text dimColor>↻ {reset}</Text>
        </Box>
      )
    }

    const isBusy = status === 'rewriting'

    return (
      <Box flexDirection="row" gap={2} alignItems="center" flexWrap="wrap">
        <Button
          key="master"
          label={isBusy ? 'Réécriture…' : 'Master Prompt'}
          variant="primary"
          onPress={() => masterPrompt($)}
        />
        {ring('5 h', limits.fiveHour, false)}
        {ring('7 j', limits.sevenDay, true)}
      </Box>
    )
  })
}
