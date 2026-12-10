'use client'
import { useEffect, type ChangeEvent, type DragEvent } from 'react'
import { useRouter } from 'next/navigation'
import Arte from '@/components/Arte'
import { lerFoto } from '@/lib/foto'
import { useLocal, useVivo } from '@/lib/vivo'
import { novoPersonagem, rotulo } from '@/rules/motor'
import { avisar, store } from '@/store'
import { useTitulo } from '@/lib/titulo'
import { confirmar } from '@/lib/confirmar'

export default function Recrutamento() {
  useVivo(store)
  useTitulo('Recrutamento')
  const router = useRouter()
  const l = useLocal(() => ({ nome: store.rascunho?.nome ?? '', foto: (store.rascunho?.foto ?? null) as string | null }))
  const temNome = l.nome.trim().length > 0
  const semNome = !temNome
  const numero = String(store.combatentes.length + 7).padStart(4, '0')
  const rot = store.rascunho ? rotulo(store.rascunho) : ''
  const quando = store.rascunho ? new Date(store.rascunho.atualizadoEm).toLocaleDateString('pt-BR') : ''

  // o watch([nome, foto]) do Vue: o rascunho acompanha o Dossiê
  useEffect(() => {
    if (store.rascunho) {
      store.rascunho.nome = l.nome.trim()
      store.rascunho.foto = l.foto
    }
  }, [l.nome, l.foto])

  async function carregar(arquivo?: File | null) {
    if (!arquivo) return
    try {
      l.foto = await lerFoto(arquivo)
    } catch {
      avisar('Configuração instável: a imagem não pôde ser lida.', true)
    }
  }
  const escolher = (e: ChangeEvent<HTMLInputElement>) => carregar(e.target.files?.[0])
  const soltar = (e: DragEvent) => carregar(e.dataTransfer?.files?.[0])

  function comecar(_e?: unknown) {
    if (!temNome) return
    if (!store.rascunho) {
      // todo combatente começa no 1º nível; quem entra depois alcança o grupo pelo Interlúdio
      const p = novoPersonagem(l.nome.trim(), 1, store.campanha.metodo)
      p.foto = l.foto
      store.rascunho = p
    }
    store.vindoDaJornada = false
    router.push('/recrutamento/jornada')
  }
  async function descartar() {
    if (!(await confirmar({ titulo: 'Descartar o rascunho?', texto: 'Nome, foto e escolhas da Jornada somem. Não há como desfazer.', acao: 'Descartar', perigo: true }))) return
    store.rascunho = null
    l.nome = ''
    l.foto = null
    avisar('Rascunho descartado.')
  }

  return (
    <div className="pa pg">
      <div className="atmo" />
      <div aria-hidden="true" className="embers">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <main className="wrap z" style={{ paddingTop: 22, paddingBottom: 48, display: "flex", flexDirection: "column", gap: 22 }}>
        <nav aria-label="Caminho" className="crumbs">
          <a href="/">TERMINAL</a>
          <span aria-hidden="true">›</span>
          <b aria-current="page">RECRUTAMENTO</b>
        </nav>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <h1 className="dsp dsp-fluid">Recrutamento</h1>
            <p className="lore" style={{ fontSize: 20, fontStyle: "italic" }}>O Inferno não espera. Escolha quem você vai ser.</p>
          </div>
          <p style={{ fontSize: 17, maxWidth: 420, color: "var(--osso-2)" }}>
            Explore raças, origens e classes à vontade. Nada fica gravado até você selar cada escolha na Jornada.
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
          <section aria-label="Exploração" style={{ flex: "999 1 640px", minWidth: "0", display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
              <a href="/recrutamento/racas/humano" className="heat" style={{ flex: "1 1 220px", display: "block" }}>
                <div className="pn" style={{ '--cut': "20px", height: "clamp(320px, 62vh, 580px)", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                  <span style={{ position: "absolute", inset: "0" }}>
                    <Arte src="/img/pacote/sem-faixa/r02-sentinela-da-noite.jpg" alt="Sentinelas da Noite em formação" pos="50% 20%" />
                  </span>
                  <div className="fade-b" style={{ background: "linear-gradient(180deg, rgba(14,12,11,0) 25%, rgba(14,12,11,.97) 72%)" }} />
                  <div style={{ position: "relative", padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
                    <span className="mono mut" style={{ fontSize: 14 }}>R-01 · 5 OPÇÕES</span>
                    <h2 className="dsp" style={{ fontSize: 52 }}>Raças</h2>
                    <p style={{ fontSize: 17 }}>Quem você é. A raça decide sua origem.</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      <span className="chip">Humano</span>
                      <span className="chip ouro">Sentinela</span>
                      <span className="chip urdak">Maykr</span>
                      <span className="chip">Demônio</span>
                      <span className="chip">Ciborgue</span>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: ".16em", textTransform: "uppercase", marginTop: 4 }}>Ver cada uma · comparar ›</span>
                  </div>
                </div>
              </a>
              <a href="/recrutamento/origens" className="heat" style={{ flex: "1 1 220px", display: "block" }}>
                <div className="pn" style={{ '--cut': "20px", height: "clamp(320px, 62vh, 580px)", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                  <span style={{ position: "absolute", inset: "0" }}>
                    <Arte src="/img/urdak.jpg" alt="Torres de Urdak sobre um mar de luz turquesa" pos="40% 50%" w={1600} h={900} />
                  </span>
                  <div className="fade-b" style={{ background: "linear-gradient(180deg, rgba(14,12,11,0) 25%, rgba(14,12,11,.97) 72%)" }} />
                  <div style={{ position: "relative", padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
                    <span className="mono mut" style={{ fontSize: 14 }}>O-02 · 4 MUNDOS</span>
                    <h2 className="dsp" style={{ fontSize: 52 }}>Origens</h2>
                    <p style={{ fontSize: 17 }}>Onde tudo começou. Leitura de mundo, sem escolha.</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      <span className="chip">Terra</span>
                      <span className="chip ouro">Argent D'Nur</span>
                      <span className="chip neg">Inferno</span>
                      <span className="chip urdak">Urdak</span>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: ".16em", textTransform: "uppercase", marginTop: 4 }}>Conhecer os mundos ›</span>
                  </div>
                </div>
              </a>
              <a href="/recrutamento/classes/fuzileiro" className="heat" style={{ flex: "1 1 220px", display: "block" }}>
                <div className="pn" style={{ '--cut': "20px", height: "clamp(320px, 62vh, 580px)", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                  <span style={{ position: "absolute", inset: "0" }}>
                    <Arte src="/img/pacote/sem-faixa/k07-fuzileiro-uac.jpg" alt="Fuzileiros UAC de armadura em combate" pos="45% 20%" />
                  </span>
                  <div className="fade-b" style={{ background: "linear-gradient(180deg, rgba(14,12,11,0) 25%, rgba(14,12,11,.97) 72%)" }} />
                  <div style={{ position: "relative", padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
                    <span className="mono mut" style={{ fontSize: 14 }}>C-03 · 12 CLASSES</span>
                    <h2 className="dsp" style={{ fontSize: 52 }}>Classes</h2>
                    <p style={{ fontSize: 17 }}>O que você faz na linha de frente.</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      <span className="chip">Fuzileiro UAC</span>
                      <span className="chip">Berserker</span>
                      <span className="chip">+10</span>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: ".16em", textTransform: "uppercase", marginTop: 4 }}>O que cada uma faz ›</span>
                  </div>
                </div>
              </a>
            </div>
            <div className="pn poco" style={{ padding: "16px 22px", display: "flex", flexWrap: "wrap", gap: "14px 28px", alignItems: "center" }}>
              <span className="eb" style={{ color: "var(--osso)" }}>Como funciona</span>
              <span style={{ fontSize: 16 }}>
                <b className="mono c-ouro">1</b>
                {" Explore e compare"}
              </span>
              <span style={{ fontSize: 16 }}>
                <b className="mono c-ouro">2</b>
                {" Nomeie o combatente no Dossiê"}
              </span>
              <span style={{ fontSize: 16 }}>
                <b className="mono c-ouro">3</b>
                {" Siga a Jornada: até 9 passos, o HUD calcula tudo"}
              </span>
            </div>
          </section>
          <aside aria-label="Dossiê do combatente" className="pn metal e-sangue" style={{ '--cut': "20px", flex: "1 1 340px", maxWidth: 420, padding: 22, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
              <h2 className="dsp" style={{ fontSize: 34 }}>Dossiê</h2>
              <span className="mono mut" style={{ fontSize: 14 }}>
                {"Nº "}
                {numero}
                {" · NÃO REGISTRADO"}
              </span>
            </div>
            <div className="orn"><i /></div>
            <div className="fld">
              <span className="lbl">Retrato</span>
              <label onDragOver={(ev) => { ev.preventDefault() }} onDrop={(ev) => { ev.preventDefault(); soltar(ev) }} className="drop mira" style={{ height: 300, width: "100%", cursor: "pointer", padding: "0", position: "relative", overflow: "hidden" }}>
                <input type="file" accept="image/*" aria-label="Enviar foto do combatente" onChange={escolher} style={{ position: "absolute", inset: "0", opacity: 0, cursor: "pointer" }} />
                {l.foto ? <>
                  <img src={l.foto} alt="Retrato enviado" width="480" height="480" loading="lazy" className="img" style={{ position: "absolute", inset: "0", filter: "sepia(.35) saturate(1.2)" }} />
                  <div className="scan" style={{ opacity: 0.4 }} />
                </> : <>
                  <svg width="120" height="150" viewBox="0 0 54 64" aria-hidden="true">
                    <path d="M27 6c6 0 10 5 10 11s-4 12-10 12-10-6-10-12S21 6 27 6Zm-15 30c4-3 9-4 15-4s11 1 15 4c5 4 8 10 8 18v10H4V54c0-8 3-14 8-18Z" fill="#2A2523" />
                  </svg>
                  <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--osso)" }}>Arraste a foto</span>
                  <span style={{ fontSize: 15 }}>Registre seu rosto antes da batalha.</span>
                </>}
              </label>
              <span className="mut" style={{ fontSize: 14 }}>
                {"Opcional. Recorte quadrado com filtro “cor de HUD”. "}
                {!!l.foto && <button onClick={() => { l.foto = null }} style={{ background: "none", border: "0", cursor: "pointer", textDecoration: "underline", padding: "0" }}>Remover</button>}
              </span>
            </div>
            <div className="fld">
              <label htmlFor="nome-combatente">Nome do combatente</label>
              <input id="nome-combatente" value={l.nome ?? ''} onChange={(ev) => (l.nome = ev.target.value as never)} maxLength={40} onKeyDown={(ev) => { if (ev.key !== "Enter") return; comecar() }} placeholder="Como o Inferno vai chamar você" className="inp" />
              {!!semNome && <>
                <span className="c-alerta" style={{ fontSize: 15 }}>Até os condenados têm nome.</span>
              </>}
            </div>
            <div className="fld">
              <span className="lbl">Nível de entrada</span>
              <div className="caixa" style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52, padding: "0 14px" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A89D92" strokeWidth="2" aria-hidden="true">
                  <path d="M6 11h12v10H6Z" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                <span className="mono" style={{ fontSize: 24, fontWeight: 700 }}>01</span>
                <span className="mut" style={{ fontSize: 15 }}>Todo combatente começa no 1º nível</span>
              </div>
              {!!(store.campanha.nivelGrupo > 1) && <span className="mut" style={{ fontSize: 14 }}>
                {"O grupo está no "}
                {store.campanha.nivelGrupo}
                º nível: depois de registrado, você alcança o grupo pelo Interlúdio, um nível por vez, com os Cristais do pacote de entrada.
              </span>}
            </div>
            {!!temNome && <>
              <button onClick={comecar} className="btn btn-p btn-lg btn-w">{store.rascunho ? 'Continuar a Jornada' : 'Comece a sua Jornada'}</button>
            </>}
            {!!semNome && <>
              <button disabled className="btn btn-p btn-lg btn-w">Comece a sua Jornada</button>
            </>}
            <div className="hr" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span className="eb">Rascunhos salvos</span>
              {!!store.rascunho && <a href="/recrutamento/jornada" className="caixa" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "12px 14px" }}>
                <span style={{ display: "flex", flexDirection: "column" }}>
                  <b style={{ fontSize: 17 }}>
                    {store.rascunho.nome || 'Sem nome'}
                    {rot ? ' · ' + rot : ''}
                  </b>
                  <span className="mono mut" style={{ fontSize: 14 }}>
                    {"PASSO "}
                    {store.rascunho.passo}
                    {" · "}
                    {quando}
                  </span>
                </span>
                <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: ".14em", textTransform: "uppercase" }}>Retomar ›</span>
              </a>}
              {!!store.rascunho && <button onClick={descartar} className="btn btn-g btn-sm" style={{ alignSelf: "flex-start" }}>Descartar rascunho</button>}
              {!store.rascunho && <p className="mut" style={{ fontSize: 15 }}>Nenhum rascunho. Uma criação interrompida fica guardada aqui.</p>}
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
