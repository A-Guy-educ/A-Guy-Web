/**
 * @fileType hook
 * @domain exercises
 * @pattern shared-store
 * @ai-summary The student's independence level in dynamic equations, one per student and shared by every ExerciseRenderer on the page, so the next exercise starts where the last one left off. Signed in: read from and saved to `/api/stats/equation-level` (user-stats). Signed out: kept in memory for the visit. Reset on `auth:changed` so a shared computer never carries one student's level to the next.
 */

'use client'

import { useEffect, useSyncExternalStore } from 'react'

import { toLevel, type IndependenceLevel } from '@/infra/math/equation/equation_independence'

export const EQUATION_LEVEL_ENDPOINT = '/api/stats/equation-level'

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

let store: LevelStore = IDLE
/** Bumped on sign-in or sign-out, so a load for the previous student is dropped. */
let generation = 0
let authBound = false
const listeners = new Set<() => void>()

function update(next: LevelStore) {
  store = next
  listeners.forEach((listener) => listener())
}

async function putLevel(level: IndependenceLevel) {
  try {
    const response = await fetch(EQUATION_LEVEL_ENDPOINT, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level }),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  } catch (error) {
    console.error('Failed to save the equation independence level:', error)
  }
}

async function readSavedLevel(): Promise<{ signedIn: boolean; level?: IndependenceLevel }> {
  try {
    const response = await fetch(EQUATION_LEVEL_ENDPOINT, {
      credentials: 'include',
      cache: 'no-store',
    })
    if (!response.ok) return { signedIn: false }
    const body = (await response.json()) as { level?: unknown } | null
    const level = body?.level
    return { signedIn: true, level: typeof level === 'number' ? toLevel(level) : undefined }
  } catch {
    return { signedIn: false }
  }
}

async function load() {
  const loading = generation
  update({ ...store, status: 'loading' })
  const saved = await readSavedLevel()
  if (loading !== generation) return
  // A level reached while loading is newer than the saved one.
  const reached = store.level
  if (!saved.signedIn) return update({ status: 'memory', level: reached })
  update({ status: 'server', level: reached ?? saved.level })
  if (reached !== undefined && reached !== saved.level) void putLevel(reached)
}

function bindAuthChanges() {
  if (authBound) return
  authBound = true
  window.addEventListener('auth:changed', () => {
    generation += 1
    update(IDLE)
    if (listeners.size) void load()
  })
}

/** Set the student's level: saved for a signed-in student, kept in memory otherwise. */
export function setEquationIndependenceLevel(level: IndependenceLevel) {
  if (level === store.level) return
  update({ ...store, level })
  if (store.status === 'server') void putLevel(level)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
const subscribeToNothing = () => () => {}
const getSnapshot = () => store
const getIdleSnapshot = () => IDLE

/**
 * The shared level and its setter. With `enabled` off (no dynamic equation on
 * screen, or a preview) nothing is loaded and both are undefined, so each
 * question keeps its level to itself.
 */
export function useEquationIndependenceLevel(enabled: boolean): {
  level?: IndependenceLevel
  setLevel?: (level: IndependenceLevel) => void
} {
  const snapshot = useSyncExternalStore(
    enabled ? subscribe : subscribeToNothing,
    enabled ? getSnapshot : getIdleSnapshot,
    getIdleSnapshot,
  )

  useEffect(() => {
    if (!enabled) return
    bindAuthChanges()
    if (store.status === 'idle') void load()
  }, [enabled])

  return enabled ? { level: snapshot.level, setLevel: setEquationIndependenceLevel } : {}
}
