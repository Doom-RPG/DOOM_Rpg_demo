/**
 * Estado "carregando" do briefing (Abrindo o slipgate…): aparece enquanto a moldura do app,
 * que só roda no navegador, ainda não montou. Sem ela o jogador via uma tela preta vazia.
 */
export default function Carregando() {
  return (
    <div className="pa carregando" role="status" aria-live="polite">
      <div className="loader" aria-hidden="true"></div>
      <span className="mono">Abrindo o slipgate…</span>
    </div>
  )
}
