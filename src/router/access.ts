import type { RouteLocationRaw } from 'vue-router'

export type TRouteAccess = 'guest' | 'unverified' | 'verified'

declare module 'vue-router' {
  interface RouteMeta {
    access?: TRouteAccess
  }
}

type TAuthState = {
  isSignedIn: boolean
  isEmailVerified: boolean
}

export const getAccessRedirect = (
  access: TRouteAccess | undefined,
  { isSignedIn, isEmailVerified }: TAuthState
): RouteLocationRaw | undefined => {
  const isVerified = isSignedIn && isEmailVerified
  switch (access) {
    // An unverified user can still open the guest pages, to sign in with another account
    case 'guest': {
      return isVerified ? '/' : undefined
    }
    case 'unverified': {
      if (!isSignedIn) return '/entrar'
      return isVerified ? '/' : undefined
    }
    case 'verified': {
      if (!isSignedIn) return '/entrar'
      return isVerified ? undefined : '/verificar-email'
    }
    default: {
      return undefined
    }
  }
}
