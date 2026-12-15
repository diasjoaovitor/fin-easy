import { financeTypes } from './finance'

type TNavItem = {
  title: string
  icon: string
  to: string
}

export const navItems: TNavItem[] = [
  {
    title: 'Carteira',
    icon: 'mdi-wallet',
    to: '/'
  },
  {
    title: financeTypes['+'].title,
    icon: financeTypes['+'].icon,
    to: '/entradas'
  },
  {
    title: financeTypes['-'].title,
    icon: financeTypes['-'].icon,
    to: '/saidas'
  }
]
