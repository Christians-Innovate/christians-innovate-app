import { Bricolage_Grotesque, Newsreader } from 'next/font/google'

const bricolage = Bricolage_Grotesque({ variable: '--font-bricolage', subsets: ['latin'] })
const newsreader = Newsreader({ variable: '--font-newsreader', subsets: ['latin'] })

export const fontVariables = `${bricolage.variable} ${newsreader.variable}`
