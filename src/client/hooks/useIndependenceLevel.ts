/**
 * @fileType hook
 * @domain exercises
 * @pattern shared-store
 * @ai-summary The student's independence level per kind of block (dynamic equations, algebra techniques), one per student and shared by every ExerciseRenderer on the page, so the next exercise starts where the last one left off. Signed in: read from and saved to `/api/stats/independence-level?kind=…` (user-stats). Signed out: kept in memory for the visit. Reset on `auth:changed` so a shared computer never carries one student's level to the next.
 */

'use client'

import { useEffect, useSyncExternalStore } from 'react'

import { toLevel, type IndependenceLevel } from '@/infra/math/equation/equation_independence'
import {
  INDEPENDENCE_KINDS,
  INDEPENDENCE_TOP,
  type IndependenceKind,
} from '@/lib/exercises/independenceKinds'

export const independenceLevelEndpoint = (kind: IndependenceKind) =>
  `/api/stats/independence-level?kind=${kind}`

/**
 * `server`: signed in, changes are saved. `memory`: signed out (or the saved
 * level could not be read), changes last until the page is left.
 */
type Status = 'idle' | 'loading' | 'server' | 'memory'

interface LevelStore {
  status: Status
  level?: IndependenceLevel
}

const IDLE: LevelStore = { status: 'idle' }

const stores: Record<IndependenceKind, LevelStore> = { equation: IDLE, algebra: IDLE }
/** Bumped on sign-in or sign-out, so a load for the previous student is dropped. */
let generation = 0
let authBound = false
const listeners: Record<IndependenceKind, Set<() => void>> = {
  equation: new Set(),
  algebra: new Set(),
}

function update(kind: IndependenceKind, next: LevelStore) {
  stores[kind] = next
  listeners[kind].forEach((listener) => listener())
}

async function putLevel(kind: IndependenceKind, level: IndependenceLevel) {
  try {
    const response = await fetch(independenceLevelEndpoint(kind), {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level }),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  } catch (error) {
    console.error(`Failed to save the ${kind} independence level:`, error)
  }
}

async function readSavedLevel(
  kind: IndependenceKind,
): Promise<{ signedIn: boolean; level?: IndependenceLevel }> {
  try {
    const response = await fetch(independenceLevelEndpoint(kind), {
      credentials: 'include',
      cache: 'no-store',
    })
    if (!response.ok) return { signedIn: false }
    const body = (await response.json()) as { level?: unknown } | null
    const level = body?.level
    return {
      signedIn: true,
      level: typeof level === 'number' ? toLevel(level, INDEPENDENCE_TOP[kind]) : undefined,
    }
  } catch {
    return { signedIn: false }
  }
}

async function load(kind: IndependenceKind) {
  const loading = generation
  update(kind, { ...stores[kind], status: 'loading' })
  const saved = await readSavedLevel(kind)
  if (loading !== generation) return
  // A level reached while loading is newer than the saved one.
  const reached = stores[kind].level
  if (!saved.signedIn) return update(kind, { status: 'memory', level: reached })
  update(kind, { status: 'server', level: reached ?? saved.level })
  if (reached !== undefined && reached !== saved.level) void putLevel(kind, reached)
}

function bindAuthChanges() {
  if (authBound) return
  authBound = true
  window.addEventListener('auth:changed', () => {
    generation += 1
    for (const kind of INDEPENDENCE_KINDS) {
      update(kind, IDLE)
      if (listeners[kind].size) void load(kind)
    }
  })
}

/** Set the student's level: saved for a signed-in student, kept in memory otherwise. */
export function setIndependenceLevel(kind: IndependenceKind, level: IndependenceLevel) {
  if (level === stores[kind].level) return
  update(kind, { ...stores[kind], level })
  if (stores[kind].status === 'server') void putLevel(kind, level)
}

function bind(kind: IndependenceKind) {
  return {
    subscribe: (listener: () => void) => {
      listeners[kind].add(listener)
      return () => {
        listeners[kind].delete(listener)
      }
    },
    getSnapshot: () => stores[kind],
    setLevel: (level: IndependenceLevel) => setIndependenceLevel(kind, level),
  }
}
/** Stable per kind, so useSyncExternalStore does not resubscribe every render. */
const bindings: Record<IndependenceKind, ReturnType<typeof bind>> = {
  equation: bind('equation'),
  algebra: bind('algebra'),
}
const subscribeToNothing = () => () => {}
const getIdleSnapshot = () => IDLE

/**
 * The shared level of one kind and its setter. With `enabled` off (no block
 * of that kind on screen, or a preview) nothing is loaded and both are
 * undefined, so each question keeps its level to itself.
 */
export function useIndependenceLevel(
  kind: IndependenceKind,
  enabled: boolean,
): {
  level?: IndependenceLevel
  setLevel?: (level: IndependenceLevel) => void
} {
  const binding = bindings[kind]
  const snapshot = useSyncExternalStore(
    enabled ? binding.subscribe : subscribeToNothing,
    enabled ? binding.getSnapshot : getIdleSnapshot,
    getIdleSnapshot,
  )

  useEffect(() => {
    if (!enabled) return
    bindAuthChanges()
    if (stores[kind].status === 'idle') void load(kind)
  }, [kind, enabled])

  return enabled ? { level: snapshot.level, setLevel: binding.setLevel } : {}
}
