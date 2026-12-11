// Geometria da mesa VTT: conversão tela ↔ mundo, zoom no ponto, células e distâncias (5e: diagonal = 1 quadro, 1,5 m).
import { describe, expect, it } from 'vitest'
import { celulaDe, distanciaQuadros, rotuloDistancia, telaParaMundo, zoomNoPonto } from '@/lib/mesa-vtt'

describe('mesa VTT: geometria', () => {
  it('tela para mundo desfaz deslocamento e escala', () => {
    expect(telaParaMundo(148, 248, { x: 100, y: 200, escala: 2 })).toEqual({ x: 24, y: 24 })
    expect(telaParaMundo(0, 0, { x: 0, y: 0, escala: 1 })).toEqual({ x: 0, y: 0 })
  })

  it('zoom no ponto mantém fixo o ponto do mundo sob o cursor', () => {
    const vista = { x: 10, y: 20, escala: 1 }
    const nova = zoomNoPonto(vista, 2, 300, 200)
    expect(nova.escala).toBe(2)
    expect(telaParaMundo(300, 200, nova)).toEqual(telaParaMundo(300, 200, vista))
  })

  it('célula do mundo pelo lado da grade', () => {
    expect(celulaDe(0, 0)).toEqual({ cx: 0, cy: 0 })
    expect(celulaDe(47.9, 48)).toEqual({ cx: 0, cy: 1 })
    expect(celulaDe(-1, -49)).toEqual({ cx: -1, cy: -2 })
  })

  it('distância em quadros conta diagonal como um quadro', () => {
    expect(distanciaQuadros(0, 0, 48 * 3, 0)).toBe(3)
    expect(distanciaQuadros(0, 0, 48 * 3, 48 * 3)).toBe(3)
    expect(distanciaQuadros(0, 0, 48 * 2, 48 * 5)).toBe(5)
    expect(distanciaQuadros(10, 10, 20, 20)).toBe(0)
  })

  it('rótulo em quadros e metros (1 quadro = 1,5 m)', () => {
    expect(rotuloDistancia(4)).toBe('4 quadros · 6 m')
    expect(rotuloDistancia(1)).toBe('1 quadro · 1,5 m')
    expect(rotuloDistancia(0)).toBe('0 quadros · 0 m')
  })
})
