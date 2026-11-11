/** Lê uma imagem e devolve um recorte quadrado (até 480 px) em JPEG, leve o bastante para o navegador guardar. */
export function lerFoto(arquivo: File, lado = 480): Promise<string> {
  return new Promise((ok, erro) => {
    if (!arquivo.type.startsWith('image/')) return erro(new Error('não é imagem'))
    const leitor = new FileReader()
    leitor.onerror = () => erro(leitor.error)
    leitor.onload = () => {
      const img = new Image()
      img.onerror = () => erro(new Error('imagem inválida'))
      img.onload = () => {
        const corte = Math.min(img.width, img.height)
        const tam = Math.min(lado, corte)
        const tela = document.createElement('canvas')
        tela.width = tela.height = tam
        tela.getContext('2d')!.drawImage(img, (img.width - corte) / 2, (img.height - corte) / 2, corte, corte, 0, 0, tam, tam)
        ok(tela.toDataURL('image/jpeg', 0.82))
      }
      img.src = leitor.result as string
    }
    leitor.readAsDataURL(arquivo)
  })
}
