import { Rubik } from 'next/font/google'

// The display face of "The New Classroom 3D" (`font-nc-display`), shared by
// /newclass and the co-branded /join.
export const newclassRubik = Rubik({
  subsets: ['hebrew', 'latin'],
  weight: ['500', '700', '800'],
  variable: '--font-rubik',
  display: 'swap',
})
