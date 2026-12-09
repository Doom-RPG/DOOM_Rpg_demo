'use client'
import type { ReactNode } from 'react'
import { ANTECEDENTE, ARMAS, ATRS, CLASSE, ESTILOS, ITEM, MUNICAO, NOME_ATR, ORIGEM, PERICIAS, RACA, TIPOS_MUN, type TipoMun } from '@/rules/dados'
import { derivar, nivelBandoleira, sinal, type Personagem } from '@/rules/motor'
import { PROTOCOLO } from '@/rules/protocolos'

const caixas = (n: number, cheias = 0) => Array.from({ length: n }, (_, i) => (i < cheias ? '■' : '☐')).join(' ')

/** campo rotulado da ficha: rótulo, espaço e valor (o espaço separa os dois no texto copiado/lido) */
function Campo({ r, v, num, className = 'campo' }: { r: string; v: ReactNode; num?: boolean; className?: string }) {
  return <div className={className}><span className="rot">{r}</span>{' '}<b className={'fi-val' + (num ? ' num' : '')}>{v}</b></div>
}

/**
 * Ficha de Combatente do Guia (Apêndice, pp. 104–105): A4 retrato, frente e verso,
 * no estilo do Portal Argent (barras escuras, títulos em vermelho-sangue, papel claro para imprimir).
 * Todos os números vêm do motor de regras.
 */
export default function FichaImpressa({ p }: { p: Personagem }) {
  const d = derivar(p)
  const raca = p.raca ? RACA[p.raca] : null
  const classe = p.classe ? CLASSE[p.classe] : null
  const forma = (g: [string, string], nome: string) => (p.genero === 'feminino' ? g[1] : p.genero === 'outros' ? nome : g[0])
  const l = p.racaOpcoes.linhagem
  const racaTxt = raca ? forma(raca.genero, raca.nome) + (l ? ` · ${l === 'imp' ? 'Imp' : 'Cavaleiro Infernal'}` : '') : ''
  const classeTxt = classe ? `${forma(classe.genero, classe.nome)} · ${p.nivel}` : ''

  const identidade: [string, string][] = [
    ['Jogador', ''],
    ['Raça / Linhagem', racaTxt],
    ['Classe (nome DOOM) e nível', classeTxt],
    ['Antecedente', p.antecedente ? ANTECEDENTE[p.antecedente].nome : ''],
    ['Subclasse', p.subclasse ?? ''],
    ['Experiência', 'Marcos de capítulo'],
    ['Idiomas', raca?.idiomas ?? ''],
    ['Origem', raca ? ORIGEM[raca.origem].nome : ''],
    ['Inspiração', ''],
  ]
  const sobrevivencia: [string, string | number][] = [
    ['PV máximos', d.pvMax],
    ['PV atuais', p.estado.pv],
    ['PV temporários', p.estado.pvTemp || ''],
    ['PEP máximo', d.pepMax],
    ['PEP atual', p.estado.pep],
    ['Classe de Armadura', d.ca],
    ['Iniciativa', sinal(d.iniciativa)],
    ['Deslocamento', d.deslTxt],
    ['Bônus de proficiência', sinal(d.prof)],
    ['Dados de Vida', `${p.estado.dv}/${p.nivel} · ${d.dv}`],
  ]
  const armasPorMun = (t: TipoMun) => d.ataques.filter((a) => a.mun === t).map((a) => a.nome).join(', ')
  const municao = TIPOS_MUN.map((t) => ({
    t, nome: MUNICAO[t].nome, max: d.municaoMax[t] ?? '', atual: p.estado.municao[t] ?? '',
    band: t === 'argent' ? '—' : ['—', 'I', 'II'][nivelBandoleira(p, t)], armas: armasPorMun(t),
  }))
  const forts = raca ? [...raca.fortes.map((f) => `+ ${f.nome}: ${f.resumo}`), ...raca.fracos.map((f) => `− ${f.nome}: ${f.resumo}`)] : []
  const feitos = classe ? Array.from({ length: p.nivel }, (_, i) => `${i + 1}º · ${classe.niveis[i + 1]}`).filter((x) => !x.endsWith('—')) : []
  const protocolos = p.protocolos.map((id) => PROTOCOLO[id]).filter(Boolean).sort((a, b) => a.nivel - b.nivel || a.nome.localeCompare(b.nome))
  const reliquia = p.racaOpcoes.reliquia ? ARMAS[p.racaOpcoes.reliquia] : null
  const cristais = p.cristais.map((c) => (c.escolha === 'pv' ? '+5 PV' : c.escolha === 'pep' ? '+5 PEP' : `Bandoleira · ${MUNICAO[c.escolha.split(':')[1] as TipoMun].nome}`)).join(' · ')
  const equipamento = [classe?.kitTxt ?? '', `Padrão: Pistola UAC, ${ITEM.motosserra.nome.toLowerCase()} (1 galão), ${ITEM.granada_frag.nome} e ${ITEM.lanca_chamas.nome}.`].filter(Boolean)

  return (
    <div className="ficha-impressa-conteudo">
      {/* FRENTE */}
      <section className="folha" aria-label="Ficha de Combatente, frente">
        <header className="topo">
          <div><span className="marca">DOOM: O Jogo de RPG · Protocolo Argent</span><h1>Ficha de Combatente</h1></div>
          <span className="lado">Frente</span>
        </header>

        <div className="identidade">
          <div className="retrato">{p.foto ? <img src={p.foto} alt={`Retrato de ${p.nome}`} /> : <span className="rot">Retrato</span>}</div>
          <div className="id-campos">
            <Campo className="campo nome" r="Nome do personagem" v={p.nome} />
            {identidade.map(([r, v]) => <Campo key={r} r={r} v={v} />)}
          </div>
        </div>

        <h2 className="barra">Atributos</h2>
        <div className="atributos">
          {ATRS.map((a) => (
            <div key={a} className="atr"><span className="rot">{NOME_ATR[a]}</span>{' '}<b className="num">{d.atr[a] ?? ''}</b>{' '}<span className="mod num">{d.atr[a] == null ? '' : sinal(d.mod[a])}</span><span className="vh"> valor · mod.</span></div>
          ))}
        </div>

        <h2 className="barra">Sobrevivência</h2>
        <div className="grade">
          {sobrevivencia.map(([r, v]) => <Campo key={r} r={r} v={v} num />)}
          <Campo r="Testes contra a morte" v={`Sucessos ${caixas(3)} · Falhas ${caixas(3)}`} />
        </div>

        <h2 className="barra">Recursos do Slayer</h2>
        <div className="grade">
          <Campo r="Combustível" v={caixas(d.galoesMax, p.estado.galoes)} />
          <Campo r="Ombro · Ciclo" v="Frag ☐ · Chamas ☐ · Gelo ☐" />
          <Campo r="Soco de Sangue" v="☐ ☐" />
          <Campo r="Execuções" v={d.execucao} num />
          <Campo r="Honra (−8 a +8)" v={`${sinal(p.honra)} · ${d.honra.faixa}`} num />
          <Campo r="CD de granada" v={d.cdArma} num />
        </div>

        <h2 className="barra">Munição</h2>
        <table className="tabela">
          <thead><tr><th>Munição</th><th>Reserva máx.</th><th>Atual</th><th>Bandoleira</th><th>Armas que usam</th><th>Notas</th></tr></thead>
          <tbody>{municao.map((m) => <tr key={m.t}><td>{m.nome}</td><td className="num">{m.max}</td><td className="num">{m.atual}</td><td>{m.band}</td><td>{m.armas}</td><td></td></tr>)}</tbody>
        </table>

        <h2 className="barra">Testes de resistência e Perícias</h2>
        <div className="pericias">
          <div className="col-tr">
            <span className="rot">Testes de resistência</span>
            {ATRS.map((a) => <div key={a} className="tr"><span className="caixa">{d.tr[a].prof ? '■' : '☐'}</span> {NOME_ATR[a]} <b className="num">{sinal(d.tr[a].valor)}</b></div>)}
          </div>
          <div className="col-per">
            <span className="rot">Perícias · Percepção passiva {d.percepcaoPassiva}</span>
            {d.pericias.map((s) => <div key={s.id} className="pericia"><span className="caixa">{s.esp ? '◆' : s.prof ? '■' : '☐'}</span> {s.nome} ({s.atr.charAt(0) + s.atr.slice(1).toLowerCase()}) <b className="num">{sinal(s.valor)}</b></div>)}
          </div>
        </div>
        <p className="rodape">Gerada pelo Portal Argent em {new Date().toLocaleDateString('pt-BR')} · {PERICIAS.length} perícias · ■ proficiente · ◆ especialização</p>
      </section>

      {/* VERSO */}
      <section className="folha" aria-label="Ficha de Combatente, verso">
        <header className="topo">
          <div><span className="marca">DOOM: O Jogo de RPG · Protocolo Argent</span><h1>{p.nome || 'Ficha de Combatente'}</h1></div>
          <span className="lado">Verso</span>
        </header>

        <h2 className="barra">Arsenal</h2>
        <table className="tabela">
          <thead><tr><th>Arma</th><th>Acerto / CD</th><th>Dano</th><th>Alcance</th><th>Munição</th><th>Mod ativo e propriedades</th><th>Calor</th></tr></thead>
          <tbody>
            {d.ataques.map((a) => {
              const arma = ARMAS[a.id]
              return (
                <tr key={a.id}>
                  <td>{a.nome}</td><td className="num">{a.cd != null ? `CD ${a.cd}` : sinal(a.bonus)}</td><td className="num">{a.dano}</td><td>{arma.alcance}</td>
                  <td>{arma.mun ? `${MUNICAO[arma.mun.tipo].nome} · ${arma.mun.gasto}` : '—'}</td><td>{a.nota}</td><td className="num">{a.nota.match(/Calor (\d)/)?.[1] ?? ''}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <h2 className="barra">Relíquia, mods e células</h2>
        <div className="grade">
          <Campo r="Relíquia Argent · Despertar · Cargas" v={reliquia ? `${reliquia.nome} · Despertar I · ${reliquia.nota}` : '—'} />
          <Campo r="Mods e aprimoramentos instalados" v="" />
          <Campo r="Células de Carga Argent (por nível)" v={d.cca ?? '—'} num />
        </div>

        <h2 className="barra">Características de raça e classe</h2>
        <div className="duas">
          <div><span className="rot">Pontos fortes e fracos da raça</span>{forts.map((f) => <p key={f}>{f}</p>)}</div>
          <div>
            <span className="rot">Características de classe e Gancho DOOM</span>
            {feitos.map((f) => <p key={f}>{f}</p>)}
            {classe && <p><b>Gancho DOOM · {classe.gancho.nome}.</b> {classe.gancho.texto}</p>}
            {p.estilo && <p><b>Estilo de Combate · {ESTILOS[p.estilo].nome}.</b> {ESTILOS[p.estilo].texto}</p>}
          </div>
        </div>

        <h2 className="barra">Protocolos, faixas, injetores ou estigmas</h2>
        <div className="grade">
          <Campo r="CD · ataque" v={d.cdProtocolo != null ? `CD ${d.cdProtocolo} · ${sinal(d.ataqueProtocolo!)}` : '—'} num />
          {protocolos.map((x) => <Campo key={x.id} r={`${x.nivel ? x.nivel + 'º nível' : 'Truque'} · ${x.tipo}`} v={`${x.nome} · ${x.ativacao} · ${x.alcance}`} />)}
        </div>

        <h2 className="barra">Equipamento, coletáveis e melhorias</h2>
        <div className="duas">
          <div><span className="rot">Equipamento e itens</span>{equipamento.map((e) => <p key={e}>{e}</p>)}</div>
          <div><span className="rot">Cristais Sentinela · Fichas Praetor</span><p>{cristais || '—'}</p></div>
        </div>

        <h2 className="barra">História e anotações</h2>
        <div className="duas">
          <div>
            <span className="rot">História</span>
            {p.historia.onde && <p>{p.historia.onde}</p>}
            {p.historia.perdeu && <p>{p.historia.perdeu}</p>}
            {p.historia.jurou && <p className="juramento">“{p.historia.jurou}”</p>}
          </div>
          <div><span className="rot">Anotações</span><p style={{ whiteSpace: 'pre-line' }}>{p.anotacoes}</p></div>
        </div>
      </section>
    </div>
  )
}
