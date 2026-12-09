'use client'
import Estados from '@/artboards/Estados'
import EstadosMobile from '@/artboards/EstadosMobile'
import Dual from '@/components/Dual'

export default function Pagina() {
  return <Dual desktop={Estados} mobile={EstadosMobile} />
}
