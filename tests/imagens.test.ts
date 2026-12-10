import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ARMAS, CLASSES, COLOSSOS, ITENS, ORIGENS, RACAS } from '@/rules/dados'
import { arte } from '@/lib/arte'

const publico = (p: string) => resolve(__dirname, '../public', p.replace(/^\//, ''))

/** Toda imagem citada no banco de dados existe em public/ (pacote de artes de 18/11/2026). */
describe('imagens · arquivos existem', () => {
  const todas: [string, string][] = [
    ...RACAS.flatMap((r) => [[`raça ${r.id}`, r.img], [`raça ${r.id} (sem faixa)`, r.imgArte]] as [string, string][]),
    ...ORIGENS.map((o) => [`origem ${o.id}`, o.img] as [string, string]),
    ...CLASSES.flatMap((c) => [[`classe ${c.id}`, c.img], [`classe ${c.id} (sem faixa)`, c.imgArte]] as [string, string][]),
    ...Object.values(ARMAS).flatMap((a) => [a.img, a.imgMini].filter(Boolean).map((i) => [`arma ${a.id}`, i!] as [string, string])),
    ...ITENS.map((i) => [`item ${i.id}`, i.img] as [string, string]),
    ...COLOSSOS.map((c) => [`colosso ${c.id}`, c.img] as [string, string]),
  ]

  it.each(todas)('%s → %s', (_rotulo, caminho) => {
    expect(caminho).toMatch(/^\/img\//)
    expect(existsSync(publico(caminho)), caminho).toBe(true)
  })

  it('raças R02–R05 do pacote; o Humano mantém a imagem atual', () => {
    const img = Object.fromEntries(RACAS.map((r) => [r.id, r.img]))
    expect(img).toEqual({
      humano: '/img/humanos.jpg',
      sentinela: '/img/pacote/r02-sentinela-da-noite.jpg',
      maykr: '/img/pacote/r03-maykr.jpg',
      demonio: '/img/pacote/r04-demonio-insurgente.jpg',
      ciborgue: '/img/pacote/r05-ciborgue.jpg',
    })
  })

  it('classes K01–K12, cada uma com a cópia sem a faixa de legenda', () => {
    const codigos = CLASSES.map((c) => c.img.match(/\/(k\d\d)-/)?.[1]).sort()
    expect(codigos).toEqual(Array.from({ length: 12 }, (_, i) => 'k' + String(i + 1).padStart(2, '0')))
    for (const c of CLASSES) expect(c.imgArte).toBe(c.img.replace('/pacote/', '/pacote/sem-faixa/'))
  })

  it('Serrat é G01 e ARC Mech é G02; cenário (S01, S02) nunca vira item', () => {
    expect(Object.fromEntries(COLOSSOS.map((c) => [c.id, c.img]))).toEqual({
      serrat: '/img/pacote/g01-serrat-o-dragao-de-guerra.jpg',
      arc: '/img/pacote/g02-arc-mech.jpg',
    })
    const tudo = JSON.stringify([ARMAS, ITENS])
    expect(tudo).not.toMatch(/s0[12]-/)
  })

  it('a pasta do pacote tem as 73 imagens do manifesto', () => {
    const manifesto = readFileSync(resolve(__dirname, 'fixtures/pacote-manifesto.csv'), 'utf8').trim().split(/\r?\n/).slice(1)
    expect(manifesto).toHaveLength(73)
    for (const linha of manifesto) {
      const arquivo = linha.split(',').find((c) => /\.jpg$/.test(c))!
      expect(existsSync(publico('/img/pacote/' + arquivo)), arquivo).toBe(true)
    }
  })
})

describe('imagens · endereço com BASE_URL', () => {
  it('monta o caminho a partir da base do site', () => {
    expect(arte('/img/pacote/a01-pistola-uac.jpg')).toBe(import.meta.env.BASE_URL + 'img/pacote/a01-pistola-uac.jpg')
    expect(arte('img/terra.jpg')).toBe(import.meta.env.BASE_URL + 'img/terra.jpg')
    expect(arte('data:image/jpeg;base64,AAAA')).toBe('data:image/jpeg;base64,AAAA')
    expect(arte('blob:http://x/1')).toBe('blob:http://x/1')
    expect(arte(null)).toBe('')
  })
})
