export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2
  }).format(value)
}

export const formatCurrencyMask = (value: number): string => {
  if (!value) {
    return '0,00'
  }

  const string = value.toString().replaceAll(/[^\d]/g, '')
  let number = Number.parseInt(string)

  if (Number.isNaN(number)) {
    return '0,00'
  }

  number /= 100

  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(number)
}

export const formatCurrencyToNumber = (value: string): number => {
  return Number.parseInt(value.replaceAll(/\D/g, '')) || 0
}
