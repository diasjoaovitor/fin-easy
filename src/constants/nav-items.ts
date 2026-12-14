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
    title: 'Entradas',
    icon: 'mdi-arrow-up',
    to: '/entradas'
  },
  {
    title: 'Saídas',
    icon: 'mdi-arrow-down',
    to: '/saidas'
  }
]
