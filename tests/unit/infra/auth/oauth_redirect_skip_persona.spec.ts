import { describe, expect, it } from 'vitest'

import { SITE_ROOT, type SafeDestination } from '@/infra/auth/oauth_sanitize'
import {
  getOnboardingRedirect,
  lessonCourseSlug,
  START_WIZARD_COMPLETED_COOKIE,
} from '@/infra/onboarding/redirect'

/** Stands in for a value that has already passed `sanitizeReturnTo`. */
const safe = (destination: string) => destination as SafeDestination

describe('getOnboardingRedirect', () => {
  it('wraps the sanitized returnTo in the /start wizard by default', () => {
    expect(getOnboardingRedirect(safe('/courses/algebra'))).toBe(
      '/start?returnTo=%2Fcourses%2Falgebra',
    )
  })

  it('sends a lesson sign-up straight back to the lesson, with no onboarding', () => {
    expect(getOnboardingRedirect(safe('/courses/c/chapters/ch/lessons/l?start=1'))).toBe(
      '/courses/c/chapters/ch/lessons/l?start=1',
    )
    expect(getOnboardingRedirect(safe('/courses/c/chapters/ch/lessons/l/exercises/e'))).toBe(
      '/courses/c/chapters/ch/lessons/l/exercises/e',
    )
  })

  it('still onboards a course page (not a lesson)', () => {
    expect(getOnboardingRedirect(safe('/courses/c'))).toBe('/start?returnTo=%2Fcourses%2Fc')
  })

  it('returns the sanitized returnTo verbatim when skipPersona is true (start wizard completed)', () => {
    // Bug #783: the /start wizard already collected teacher / course / exam
    // date. Sending new users through onboarding again bounces them into a
    // redundant step whose server-side auth check can fire `redirect('/login')`
    // if the freshly-set auth cookie isn't readable on the immediate follow-up
    // request — producing the "second login popup" symptom.
    expect(getOnboardingRedirect(safe('/courses/algebra'), { skipPersona: true })).toBe(
      '/courses/algebra',
    )
  })

  it('does not honor skipPersona when it is false', () => {
    expect(getOnboardingRedirect(safe('/courses/algebra'), { skipPersona: false })).toBe(
      '/start?returnTo=%2Fcourses%2Falgebra',
    )
  })

  it('wraps the site root when there was no destination to return to', () => {
    expect(getOnboardingRedirect(SITE_ROOT)).toBe('/start?returnTo=%2F')
  })

  it('flags a class join to onboard after enrolling (the class decides the course)', () => {
    expect(getOnboardingRedirect(safe('/join?resume=1'))).toBe('/join?resume=1&onboard=1')
    expect(getOnboardingRedirect(safe('/join'))).toBe('/join?onboard=1')
  })

  it('does not flag a class join after /start: the wizard already ran', () => {
    expect(getOnboardingRedirect(safe('/join?resume=1'), { skipPersona: true })).toBe(
      '/join?resume=1',
    )
  })

  it('does not mistake a look-alike path for /join or /start', () => {
    expect(getOnboardingRedirect(safe('/joinery'))).toBe('/start?returnTo=%2Fjoinery')
    expect(getOnboardingRedirect(safe('/starter'))).toBe('/start?returnTo=%2Fstarter')
  })

  it('never wraps a destination already inside onboarding', () => {
    expect(getOnboardingRedirect(safe('/start?returnTo=/x'))).toBe('/start?returnTo=/x')
    expect(getOnboardingRedirect(safe('/onboarding/persona?returnTo=/x'))).toBe(
      '/onboarding/persona?returnTo=/x',
    )
    expect(
      getOnboardingRedirect(safe('/onboarding/persona?returnTo=/x'), { skipPersona: true }),
    ).toBe('/onboarding/persona?returnTo=/x')
  })

  it('leaves an already-safe sibling destination intact', () => {
    // Regression: this used to be re-sanitized inside, under the browser's
    // empty policy, which reset it to the home page.
    expect(getOnboardingRedirect(safe('https://app2.aguy.co.il/dashboard'))).toBe(
      '/start?returnTo=https%3A%2F%2Fapp2.aguy.co.il%2Fdashboard',
    )
  })

  it('does not double-wrap an absolute sibling URL already pointing at onboarding', () => {
    expect(
      getOnboardingRedirect(safe('https://app2.aguy.co.il/onboarding/persona?returnTo=/x')),
    ).toBe('https://app2.aguy.co.il/onboarding/persona?returnTo=/x')
  })

  it('exposes the wizard completion cookie name', () => {
    expect(START_WIZARD_COMPLETED_COOKIE).toBe('start_wizard_completed')
  })
})

describe('lessonCourseSlug', () => {
  it('reads the course slug off a lesson on this site', () => {
    expect(lessonCourseSlug(safe('/courses/T1/chapters/geometry/lessons/makbiliot'))).toBe('T1')
    expect(lessonCourseSlug(safe('/courses/T1/chapters/g/lessons/m?start=1'))).toBe('T1')
    expect(lessonCourseSlug(safe('/courses/%D7%90/chapters/g/lessons/m'))).toBe('א')
  })

  it('is null for anything that is not a lesson here', () => {
    expect(lessonCourseSlug(safe('/courses/T1'))).toBeNull()
    expect(lessonCourseSlug(safe('/courses/T1/chapters/g'))).toBeNull()
    expect(lessonCourseSlug(SITE_ROOT)).toBeNull()
    expect(
      lessonCourseSlug(safe('https://app2.aguy.co.il/courses/T1/chapters/g/lessons/m')),
    ).toBeNull()
  })
})
