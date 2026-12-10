'use client'
import Estados from '@/artboards/Estados'
import EstadosMobile from '@/artboards/EstadosMobile'
import Dual from '@/components/Dual'
import SoMestre from '@/components/SoMestre'

export default function Pagina() {
  return <SoMestre titulo="Estados"><Dual desktop={Estados} mobile={EstadosMobile} /></SoMestre>
}
