import 'react'

// o design usa variáveis CSS inline (--cut, --ml, --mi, --hc…)
declare module 'react' {
  interface CSSProperties {
    [variavel: `--${string}`]: string | number | undefined
  }
}
