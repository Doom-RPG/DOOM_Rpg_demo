'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Arte from '@/components/Arte'
import ImagemMidia from '@/components/ImagemMidia'
import { arte } from '@/lib/arte'
import { lerMidia } from '@/lib/midia'
import { movimentoReduzido } from '@/lib/movimento'

/**
 * Visor do Codex. Com modelo (.stl ou .3mf, enviado pelo Mestre ou em public/models/<id>.stl|.3mf), abre a cena 3D
 * com three.js carregado só aqui: arrastar gira, roda ou pinça aproxima, botão direito ou dois dedos movem.
 * Pelo teclado: com o modelo em foco, setas movem e Shift+setas giram; os botões abaixo giram e aproximam.
 * Sem modelo, mostra a prévia 2D com os pontos de interesse.
 */
export type Luz = 'inferno' | 'marte' | 'urdak'
interface Props {
  id: string
  nome: string
  img: string | null
  imgMidia: string | null
  modelo: string | null
  pontos?: { nome: string; x: string; y: string; cor: string; texto: string }[]
}

const LUZES: Record<Luz, { nome: string; palco: string; anel: string; chave: number; contra: number }> = {
  inferno: { nome: 'Inferno', palco: 'radial-gradient(60% 55% at 50% 62%, rgba(226,88,34,.38), rgba(80,10,8,.5) 55%, #070605 85%)', anel: 'rgba(226,88,34,.85)', chave: 0xffb07a, contra: 0xe25822 },
  marte: { nome: 'Marte', palco: 'radial-gradient(60% 55% at 50% 62%, rgba(196,110,60,.34), rgba(70,30,15,.5) 55%, #070605 85%)', anel: 'rgba(214,140,80,.85)', chave: 0xf0c49a, contra: 0xc46e3c },
  urdak: { nome: 'Urdak', palco: 'radial-gradient(60% 55% at 50% 62%, rgba(127,214,255,.32), rgba(10,50,70,.5) 55%, #050708 85%)', anel: 'rgba(127,214,255,.85)', chave: 0xd8f3ff, contra: 0x7fd6ff },
}

type Cena = { dispose: () => void; reset: () => void; auto: (v: boolean) => void; luz: (l: Luz) => void; girar: (rad: number) => void; zoom: (fator: number) => void }

/** public/models/indice.json lista os modelos publicados com o site (ex.: ["imp.stl", "serrat.3mf"]). */
let indice: Promise<string[]> | null = null
const modelosPublicos = () =>
  (indice ??= fetch(arte('/models/indice.json'))
    .then((r) => (r.ok ? r.json() : []))
    .then((x) => (Array.isArray(x) ? (x as string[]) : []))
    .catch(() => []))

async function bytesDoModelo(id: string, modelo: string | null): Promise<{ dados: ArrayBuffer; ext: 'stl' | '3mf' } | null> {
  if (modelo) {
    const m = await lerMidia(modelo)
    if (!m) return null
    return { dados: await m.blob.arrayBuffer(), ext: /\.3mf$/i.test(m.nome) ? '3mf' : 'stl' }
  }
  const lista = await modelosPublicos()
  for (const ext of ['stl', '3mf'] as const) {
    if (!lista.includes(`${id}.${ext}`)) continue
    const r = await fetch(arte(`/models/${id}.${ext}`))
    if (r.ok) return { dados: await r.arrayBuffer(), ext }
  }
  return null
}

export default function Visor3D({ id, nome, img, imgMidia, modelo, pontos }: Props) {
  const [luz, setLuz] = useState<Luz>('inferno')
  // giro automático só quando o sistema não pede menos movimento (o jogador ainda pode ligar no botão)
  const [auto, setAuto] = useState(() => !movimentoReduzido())
  const [estado, setEstado] = useState<'2d' | 'carregando' | '3d' | 'erro'>('2d')
  const [erro, setErro] = useState('')
  const [ponto, setPonto] = useState(0)
  const palco = useRef<HTMLDivElement>(null)
  const cena = useRef<Cena | null>(null)
  // a cena nasce com a luz e o giro atuais, sem remontar quando eles mudam
  const atual = useRef({ luz, auto })
  atual.current = { luz, auto }
  const lado = LUZES[luz]
  const legenda = pontos?.[ponto] ?? null

  useEffect(() => {
    let cancelado = false
    setEstado('2d')
    async function montar() {
      if (typeof window === 'undefined' || !('WebGLRenderingContext' in window)) return
      const bytes = await bytesDoModelo(id, modelo).catch(() => null)
      if (!bytes || cancelado) return
      setEstado('carregando')
      try {
        const THREE = await import('three')
        const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
        let objeto: import('three').Object3D
        if (bytes.ext === 'stl') {
          const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js')
          const geo = new STLLoader().parse(bytes.dados)
          geo.computeVertexNormals()
          objeto = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xb8aea0, metalness: 0.35, roughness: 0.55 }))
          objeto.rotation.x = -Math.PI / 2 // STL costuma vir com Z para cima
        } else {
          const { ThreeMFLoader } = await import('three/examples/jsm/loaders/3MFLoader.js')
          objeto = new ThreeMFLoader().parse(bytes.dados)
          objeto.rotation.x = -Math.PI / 2
        }
        if (cancelado || !palco.current) return
        const el = palco.current
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
        renderer.setSize(el.clientWidth, el.clientHeight)
        renderer.domElement.setAttribute('aria-label', `Modelo 3D de ${nome}. Setas movem, Shift+setas giram.`)
        renderer.domElement.tabIndex = 0
        renderer.domElement.setAttribute('role', 'img')
        renderer.domElement.style.touchAction = 'none'
        el.appendChild(renderer.domElement)
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(40, el.clientWidth / Math.max(1, el.clientHeight), 0.01, 5000)
        const amb = new THREE.AmbientLight(0xffffff, 0.35)
        const chave = new THREE.DirectionalLight(LUZES[atual.current.luz].chave, 2.2)
        const contra = new THREE.DirectionalLight(LUZES[atual.current.luz].contra, 1.6)
        chave.position.set(3, 5, 4)
        contra.position.set(-4, 2, -5)
        scene.add(amb, chave, contra, objeto)
        // enquadra o modelo
        const caixa = new THREE.Box3().setFromObject(objeto)
        const centro = caixa.getCenter(new THREE.Vector3())
        const tam = caixa.getSize(new THREE.Vector3()).length() || 1
        objeto.position.sub(centro)
        camera.position.set(0, tam * 0.35, tam * 1.25)
        camera.near = tam / 100
        camera.far = tam * 20
        camera.updateProjectionMatrix()
        const controles = new OrbitControls(camera, renderer.domElement)
        controles.enableDamping = true
        controles.autoRotate = atual.current.auto
        controles.autoRotateSpeed = 1.2
        controles.screenSpacePanning = true
        controles.target.set(0, 0, 0)
        controles.update()
        controles.saveState()
        controles.listenToKeyEvents(renderer.domElement)
        // giro e zoom pelos botões: mexe a câmera em volta do alvo, como o arrastar faria
        const deslocar = (f: (o: import('three').Vector3) => void) => {
          const o = camera.position.clone().sub(controles.target)
          f(o)
          camera.position.copy(controles.target).add(o)
          controles.update()
        }
        const eixoY = new THREE.Vector3(0, 1, 0)
        let raf = 0
        const quadro = () => {
          raf = requestAnimationFrame(quadro)
          controles.update()
          renderer.render(scene, camera)
        }
        quadro()
        const obs = new ResizeObserver(() => {
          renderer.setSize(el.clientWidth, el.clientHeight)
          camera.aspect = el.clientWidth / Math.max(1, el.clientHeight)
          camera.updateProjectionMatrix()
        })
        obs.observe(el)
        cena.current = {
          reset: () => controles.reset(),
          girar: (rad) => deslocar((o) => o.applyAxisAngle(eixoY, rad)),
          zoom: (fator) => deslocar((o) => o.multiplyScalar(fator)),
          auto: (v) => (controles.autoRotate = v),
          luz: (l) => {
            chave.color.setHex(LUZES[l].chave)
            contra.color.setHex(LUZES[l].contra)
          },
          dispose: () => {
            cancelAnimationFrame(raf)
            obs.disconnect()
            controles.stopListenToKeyEvents()
            controles.dispose()
            objeto.traverse((o) => {
              const m = o as import('three').Mesh
              m.geometry?.dispose?.()
              const mat = m.material as import('three').Material | import('three').Material[] | undefined
              if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
              else mat?.dispose?.()
            })
            renderer.dispose()
            renderer.domElement.remove()
          },
        }
        setEstado('3d')
      } catch (e) {
        if (cancelado) return
        setEstado('erro')
        setErro(e instanceof Error ? e.message : 'arquivo inválido')
      }
    }
    montar()
    return () => {
      cancelado = true
      cena.current?.dispose()
      cena.current = null
    }
  }, [id, modelo, nome])

  useEffect(() => {
    cena.current?.auto(auto)
  }, [auto])
  useEffect(() => {
    cena.current?.luz(luz)
  }, [luz])
  const restaurar = () => {
    cena.current?.reset()
    setPonto(0)
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }} aria-label="Visualizador 3D">
      <div className="mira" style={{ '--ml': '28px', position: 'relative', height: 'clamp(360px, 62vh, 640px)', overflow: 'hidden', background: lado.palco, border: '1px solid var(--linha)' } as CSSProperties}>
        <div style={{ position: 'absolute', left: '50%', bottom: 60, width: '70%', height: 70, transform: 'translateX(-50%)', borderRadius: '50%', opacity: 0.7, border: `1px solid ${lado.anel}`, boxShadow: `0 0 40px ${lado.anel}` }}></div>
        <div ref={palco} style={{ position: 'absolute', inset: 0, visibility: estado === '3d' ? 'visible' : 'hidden' }}></div>
        {estado !== '3d' && (
          <div className={auto ? 'holo' : undefined} style={{ position: 'absolute', inset: '40px 30px 80px' }}>
            {imgMidia ? (
              <ImagemMidia id={imgMidia} alt={`${nome}, prévia 2D`} fit="contain" />
            ) : img ? (
              <Arte src={img} alt={`${nome}, prévia 2D`} fit="contain" />
            ) : (
              <span className="arte-falha img" role="img" aria-label={`${nome}: sem imagem`}><svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7Z" /><path d="M12 22V12M21 7l-9 5-9-5" /></svg></span>
            )}
            {(pontos ?? []).map((p, k) => (
              <button key={p.nome} className="hs" style={{ left: p.x, top: p.y, '--hc': p.cor } as CSSProperties} aria-label={p.nome} aria-pressed={ponto === k} onClick={() => setPonto(k)}></button>
            ))}
          </div>
        )}
        <div className="scan" style={{ opacity: 0.45 }}></div>
        {estado === 'carregando' && (
          <div className="slip" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, background: 'rgba(10,9,8,.7)' }} role="status">
            <div className="loader" style={{ position: 'relative', zIndex: 2 }}></div><span className="mono" style={{ position: 'relative', zIndex: 2, fontSize: 16 }}>Abrindo o slipgate…</span>
          </div>
        )}
        <div style={{ position: 'absolute', left: 16, top: 14, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="tag dim">{estado === '3d' ? 'Modelo 3D' : 'Prévia 2D'}</span>
          {estado === 'erro' && <span className="mono c-alerta" role="alert" style={{ fontSize: 14 }}>Sinal perdido: o modelo não abriu ({erro}). Mostrando a imagem.</span>}
        </div>
        {legenda && estado !== '3d' && <div style={{ position: 'absolute', right: 16, top: 14 }} className="rc" role="note"><b className="rc-t">{legenda.nome}</b><p style={{ fontSize: 15 }}>{legenda.texto}</p></div>}
        <span className="mono mut" style={{ position: 'absolute', left: 16, bottom: 14, fontSize: 14 }}>{estado === '3d' ? 'ARRASTAR OU SHIFT+SETAS = GIRAR · ROLAR OU PINÇAR = ZOOM · BOTÃO DIREITO, DOIS DEDOS OU SETAS = MOVER' : 'SEM MODELO 3D · O MESTRE PODE ENVIAR .STL OU .3MF'}</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <button className="ib" aria-label="Restaurar câmera" onClick={restaurar}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 4v6h6" /><path d="M4 10a8 8 0 1 1 2 7" /></svg></button>
        {([
          ['Girar para a esquerda', () => cena.current?.girar(-Math.PI / 12), <path key="e" d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />],
          ['Girar para a direita', () => cena.current?.girar(Math.PI / 12), <path key="d" d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />],
          ['Aproximar', () => cena.current?.zoom(0.85), <path key="a" d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21M10.5 8v5M8 10.5h5" />],
          ['Afastar', () => cena.current?.zoom(1 / 0.85), <path key="f" d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21M8 10.5h5" />],
        ] as const).map(([rotulo, agir, icone]) => (
          <button key={rotulo} className="ib" aria-label={rotulo} title={rotulo} disabled={estado !== '3d'} onClick={agir}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{icone}</svg></button>
        ))}
        <button className={'sw' + (auto ? ' on' : '')} aria-pressed={auto} style={{ marginLeft: 6 }} onClick={() => setAuto(!auto)}><i></i>Girar sozinho</button>
        <span style={{ flex: 1 }}></span>
        <span className="eb">Luz</span>
        <div className="seg" role="radiogroup" aria-label="Predefinição de luz">
          {(Object.keys(LUZES) as Luz[]).map((k) => (
            <button key={k} role="radio" aria-checked={luz === k} type="button" onClick={() => setLuz(k)}>{LUZES[k].nome}</button>
          ))}
        </div>
      </div>
    </section>
  )
}
