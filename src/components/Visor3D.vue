<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { arte } from '@/lib/arte'
import { lerMidia } from '@/lib/midia'
import Arte from './Arte.vue'
import ImagemMidia from './ImagemMidia.vue'

/**
 * Visor do Codex. Com modelo (.stl ou .3mf, enviado pelo Mestre ou em public/models/<id>.stl|.3mf), abre a cena 3D
 * com three.js carregado só aqui: arrastar gira, roda ou pinça aproxima, botão direito ou dois dedos movem.
 * Sem modelo, mostra a prévia 2D com os pontos de interesse.
 */
export type Luz = 'inferno' | 'marte' | 'urdak'
const props = defineProps<{
  id: string
  nome: string
  img: string | null
  imgMidia: string | null
  modelo: string | null
  pontos?: { nome: string; x: string; y: string; cor: string; texto: string }[]
}>()

const LUZES: Record<Luz, { nome: string; palco: string; anel: string; chave: number; contra: number }> = {
  inferno: { nome: 'Inferno', palco: 'radial-gradient(60% 55% at 50% 62%, rgba(226,88,34,.38), rgba(80,10,8,.5) 55%, #070605 85%)', anel: 'rgba(226,88,34,.85)', chave: 0xffb07a, contra: 0xe25822 },
  marte: { nome: 'Marte', palco: 'radial-gradient(60% 55% at 50% 62%, rgba(196,110,60,.34), rgba(70,30,15,.5) 55%, #070605 85%)', anel: 'rgba(214,140,80,.85)', chave: 0xf0c49a, contra: 0xc46e3c },
  urdak: { nome: 'Urdak', palco: 'radial-gradient(60% 55% at 50% 62%, rgba(127,214,255,.32), rgba(10,50,70,.5) 55%, #050708 85%)', anel: 'rgba(127,214,255,.85)', chave: 0xd8f3ff, contra: 0x7fd6ff },
}
const luz = ref<Luz>('inferno')
const auto = ref(true)
const estado = ref<'2d' | 'carregando' | '3d' | 'erro'>('2d')
const erro = ref('')
const ponto = ref(0)
const palco = ref<HTMLDivElement | null>(null)
const lado = computed(() => LUZES[luz.value])
const legenda = computed(() => props.pontos?.[ponto.value] ?? null)

// ── three.js (carregado sob demanda)
type Cena = { dispose: () => void; reset: () => void; auto: (v: boolean) => void; luz: (l: Luz) => void }
const cena = shallowRef<Cena | null>(null)

/** public/models/indice.json lista os modelos publicados com o site (ex.: ["imp.stl", "serrat.3mf"]). */
let indice: Promise<string[]> | null = null
const modelosPublicos = () =>
  (indice ??= fetch(arte('/models/indice.json'))
    .then((r) => (r.ok ? r.json() : []))
    .then((x) => (Array.isArray(x) ? (x as string[]) : []))
    .catch(() => []))

async function bytesDoModelo(): Promise<{ dados: ArrayBuffer; ext: 'stl' | '3mf' } | null> {
  if (props.modelo) {
    const m = await lerMidia(props.modelo)
    if (!m) return null
    return { dados: await m.blob.arrayBuffer(), ext: /\.3mf$/i.test(m.nome) ? '3mf' : 'stl' }
  }
  const lista = await modelosPublicos()
  for (const ext of ['stl', '3mf'] as const) {
    if (!lista.includes(`${props.id}.${ext}`)) continue
    const r = await fetch(arte(`/models/${props.id}.${ext}`))
    if (r.ok) return { dados: await r.arrayBuffer(), ext }
  }
  return null
}

async function montar() {
  cena.value?.dispose()
  cena.value = null
  estado.value = '2d'
  if (typeof window === 'undefined' || !('WebGLRenderingContext' in window)) return
  const bytes = await bytesDoModelo().catch(() => null)
  if (!bytes) return
  estado.value = 'carregando'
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
    const el = palco.value!
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.domElement.setAttribute('aria-label', `Modelo 3D de ${props.nome}`)
    renderer.domElement.setAttribute('role', 'img')
    renderer.domElement.style.touchAction = 'none'
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, el.clientWidth / Math.max(1, el.clientHeight), 0.01, 5000)
    const amb = new THREE.AmbientLight(0xffffff, 0.35)
    const chave = new THREE.DirectionalLight(LUZES[luz.value].chave, 2.2)
    const contra = new THREE.DirectionalLight(LUZES[luz.value].contra, 1.6)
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
    controles.autoRotate = auto.value
    controles.autoRotateSpeed = 1.2
    controles.screenSpacePanning = true
    controles.target.set(0, 0, 0)
    controles.update()
    controles.saveState()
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
    estado.value = '3d'
    cena.value = {
      reset: () => controles.reset(),
      auto: (v) => (controles.autoRotate = v),
      luz: (l) => {
        chave.color.setHex(LUZES[l].chave)
        contra.color.setHex(LUZES[l].contra)
      },
      dispose: () => {
        cancelAnimationFrame(raf)
        obs.disconnect()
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
  } catch (e) {
    estado.value = 'erro'
    erro.value = e instanceof Error ? e.message : 'arquivo inválido'
  }
}

watch(() => [props.id, props.modelo], montar, { immediate: true })
watch(auto, (v) => cena.value?.auto(v))
watch(luz, (l) => cena.value?.luz(l))
onBeforeUnmount(() => cena.value?.dispose())
const restaurar = () => {
  cena.value?.reset()
  ponto.value = 0
}
</script>

<template>
  <section style="display: flex; flex-direction: column; gap: 12px" aria-label="Visualizador 3D">
    <div class="mira" :style="{ '--ml': '28px', position: 'relative', height: 'clamp(360px, 62vh, 640px)', overflow: 'hidden', background: lado.palco, border: '1px solid var(--linha)' }">
      <div style="position: absolute; left: 50%; bottom: 60px; width: 70%; height: 70px; transform: translateX(-50%); border-radius: 50%; opacity: .7" :style="{ border: `1px solid ${lado.anel}`, boxShadow: `0 0 40px ${lado.anel}` }"></div>
      <div ref="palco" style="position: absolute; inset: 0" :style="{ visibility: estado === '3d' ? 'visible' : 'hidden' }"></div>
      <div v-if="estado !== '3d'" :class="auto ? 'holo' : ''" style="position: absolute; inset: 40px 30px 80px">
        <ImagemMidia v-if="imgMidia" :id="imgMidia" :alt="`${nome}, prévia 2D`" fit="contain" />
        <Arte v-else-if="img" :src="img" :alt="`${nome}, prévia 2D`" fit="contain" />
        <span v-else class="arte-falha img" role="img" :aria-label="`${nome}: sem imagem`"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7Z" /><path d="M12 22V12M21 7l-9 5-9-5" /></svg></span>
        <button v-for="(p, k) in pontos ?? []" :key="p.nome" class="hs" :style="{ left: p.x, top: p.y, '--hc': p.cor }" :aria-label="p.nome" :aria-pressed="ponto === k" @click="ponto = k"></button>
      </div>
      <div class="scan" style="opacity: .45"></div>
      <div v-if="estado === 'carregando'" class="slip" style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; background: rgba(10,9,8,.7)" role="status">
        <div class="loader" style="position: relative; z-index: 2"></div><span class="mono" style="position: relative; z-index: 2; font-size: 16px">Abrindo o slipgate…</span>
      </div>
      <div style="position: absolute; left: 16px; top: 14px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap">
        <span class="tag dim">{{ estado === '3d' ? 'Modelo 3D' : 'Prévia 2D' }}</span>
        <span v-if="estado === 'erro'" class="mono c-alerta" role="alert" style="font-size: 14px">Sinal perdido: o modelo não abriu ({{ erro }}). Mostrando a imagem.</span>
      </div>
      <div v-if="legenda && estado !== '3d'" style="position: absolute; right: 16px; top: 14px" class="rc" role="note"><h5>{{ legenda.nome }}</h5><p style="font-size: 15px">{{ legenda.texto }}</p></div>
      <span class="mono mut" style="position: absolute; left: 16px; bottom: 14px; font-size: 14px">{{ estado === '3d' ? 'ARRASTAR = GIRAR · ROLAR OU PINÇAR = ZOOM · BOTÃO DIREITO OU DOIS DEDOS = MOVER' : 'SEM MODELO 3D · O MESTRE PODE ENVIAR .STL OU .3MF' }}</span>
    </div>
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
      <button class="ib" aria-label="Restaurar câmera" @click="restaurar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4v6h6" /><path d="M4 10a8 8 0 1 1 2 7" /></svg></button>
      <button class="sw" :class="{ on: auto }" :aria-pressed="auto" style="margin-left: 6px" @click="auto = !auto"><i></i>Girar sozinho</button>
      <span style="flex: 1"></span>
      <span class="eb">Luz</span>
      <div style="display: flex; gap: 4px" role="radiogroup" aria-label="Predefinição de luz">
        <button v-for="(l, k) in LUZES" :key="k" role="radio" :aria-checked="luz === k" :style="{ minHeight: '44px', padding: '0 14px', border: `1px solid ${luz === k ? '#B3201B' : 'rgba(232,220,200,.26)'}`, background: luz === k ? 'rgba(179,32,27,.3)' : 'transparent', color: 'var(--osso)', fontWeight: 700, fontSize: '15px', letterSpacing: '.12em', textTransform: 'uppercase', cursor: 'pointer' }" @click="luz = k">{{ l.nome }}</button>
      </div>
    </div>
  </section>
</template>
