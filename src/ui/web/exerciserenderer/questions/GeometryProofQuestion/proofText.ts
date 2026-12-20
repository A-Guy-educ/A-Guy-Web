import { LEMMA_BY_ID } from '@/lib/geometry-engine/lemmas/index'
import { GIVEN_REASON } from '@/lib/geometry-engine/proof-problem'
import type { Lemma } from '@/lib/geometry-engine/types'

export type Translate = (key: string) => string

export function lemmaName(lemma: Lemma, locale: string): string {
  return locale === 'en' ? lemma.nameEn : lemma.nameHe
}

/** A step's reason as the student reads it: "given", or the theorem's name. */
export function reasonText(reason: string, t: Translate, locale: string): string {
  if (reason === GIVEN_REASON) return t('geometryProof.given')
  const lemma = LEMMA_BY_ID[reason]
  return lemma ? lemmaName(lemma, locale) : reason
}
