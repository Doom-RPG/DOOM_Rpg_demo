import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    // testes de regras rodam em Node; os de tela pedem happy-dom no topo do arquivo
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    // a criação completa da Jornada monta o app inteiro passo a passo: com a suíte em paralelo passa dos 5 s padrão
    testTimeout: 20000,
    // o happy-dom não deve abrir abas nem baixar nada quando um teste clica em links _blank/download
    // (o tipo embutido no Vitest 2 é anterior às opções de navegação do happy-dom 21, que funcionam em execução)
    environmentOptions: { happyDOM: { settings: { navigation: { disableChildPageNavigation: true, disableMainFrameNavigation: true, disableChildFrameNavigation: true } } as Record<string, unknown> } },
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/app/**', 'src/types/**', 'src/artboards/**'],
    },
  },
})
