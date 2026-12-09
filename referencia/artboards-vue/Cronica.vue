<template>
<div class="pa pg">
  <div class="atmo"></div>
  <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>

  

  <main class="wrap z" style="padding-top: 20px; padding-bottom: 44px; display: flex; flex-direction: column; gap: 20px">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px">
      <div style="display: flex; flex-direction: column; gap: 8px">
        <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><b>CRÔNICA</b></nav>
        <h1 class="dsp" style="font-size: 64px">Crônica da campanha</h1>
      </div>
      <p class="lore" style="font-size: 18px; font-style: italic">Onde a guerra está. Nada do que vem depois.</p>
    </div>

    <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 14px" aria-label="Atos">
      <a href="#" class="pn" style="height: 150px; display: flex; flex-direction: column; justify-content: flex-end">
        <img class="img" src="/img/terra.jpg" alt="" style="position: absolute; inset: 0; object-position: 70% 50%; filter: saturate(.5)">
        <div class="fade-b"></div>
        <div style="position: relative; padding: 14px 16px; display: flex; justify-content: space-between; align-items: flex-end"><span><span class="eb">Ato I</span><b class="hc" style="display: block; font-size: 24px">Ecos de Phobos</b></span><span class="tag dim">Cap. 1–3 · concluído</span></div>
      </a>
      <div class="mira m-brasa m-out">
        <a href="#" class="pn e-brasa" aria-current="true" style="height: 150px; display: flex; flex-direction: column; justify-content: flex-end">
          <img class="img" src="/img/inferno.jpg" alt="" style="position: absolute; inset: 0">
          <div class="fade-b"></div>
          <div style="position: relative; padding: 14px 16px; display: flex; justify-content: space-between; align-items: flex-end"><span><span class="eb" style="color: var(--osso)">Ato II</span><b class="hc" style="display: block; font-size: 24px">A Fornalha</b></span><span class="tag">Cap. 4–7 · em curso</span></div>
        </a>
      </div>
      <div class="pn static" style="height: 150px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 6px" aria-label="Ato III, sinal perdido">
        <span class="eb" style="position: relative">Ato III</span>
        <b class="hc glitch c-alerta" style="position: relative; font-size: 26px">Sinal perdido</b>
      </div>
      <div class="pn static" style="height: 150px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 6px" aria-label="Ato IV, sinal perdido">
        <span class="eb" style="position: relative">Ato IV</span>
        <b class="hc glitch c-alerta" style="position: relative; font-size: 26px">Sinal perdido</b>
      </div>
    </section>

    <section aria-label="Capítulos do Ato II" style="display: flex; flex-direction: column; gap: 10px">
      <span class="eb">Ato II · capítulos</span>
      <div style="position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0">
        <div style="position: absolute; left: 12.5%; right: 12.5%; top: 15px; height: 2px; background: linear-gradient(90deg, #C9962A 0%, #C9962A 34%, #E25822 34%, #E25822 40%, #3A3431 40%)"></div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; position: relative"><span style="width: 32px; height: 32px; transform: rotate(45deg); background: #3A2A0C; border: 2px solid var(--ouro)"></span><b style="font-size: 16px; letter-spacing: .12em; text-transform: uppercase">Cap. 4 · concluído</b></div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; position: relative"><span style="width: 32px; height: 32px; transform: rotate(45deg); background: var(--uac); border: 2px solid var(--osso); box-shadow: 0 0 16px rgba(226,88,34,.7)"></span><b style="font-size: 16px; letter-spacing: .12em; text-transform: uppercase">Cap. 5 · atual</b></div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; position: relative"><span style="width: 32px; height: 32px; transform: rotate(45deg); background: #141110; border: 2px dashed var(--fumaca)"></span><b class="mut" style="font-size: 16px; letter-spacing: .12em; text-transform: uppercase">Cap. 6 · sinal perdido</b></div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; position: relative"><span style="width: 32px; height: 32px; transform: rotate(45deg); background: #141110; border: 2px dashed var(--fumaca)"></span><b class="mut" style="font-size: 16px; letter-spacing: .12em; text-transform: uppercase">Cap. 7 · sinal perdido</b></div>
      </div>
    </section>

    <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start">
      <section class="pn metal e-sangue" style="--cut: 22px; flex: 999 1 620px; min-width: 0; display: flex; flex-direction: column" aria-label="Capítulo atual">
        <div style="position: relative; height: 260px; overflow: hidden">
          <img class="img" src="/img/inferno.jpg" alt="Refinaria de Kadingir sob chuva de brasas" style="object-position: 50% 70%">
          <div class="fade-b"></div>
          <div style="position: absolute; left: 28px; bottom: 20px; right: 28px; display: flex; flex-direction: column; gap: 8px">
            <span class="eb" style="color: var(--osso)">Capítulo 5 · em curso</span>
            <h2 class="dsp" style="font-size: 56px">A Fornalha de Kadingir</h2>
          </div>
        </div>
        <div style="padding: 24px 28px 28px; display: flex; flex-wrap: wrap; gap: 28px">
          <div style="flex: 3 1 340px; display: flex; flex-direction: column; gap: 14px">
            <p class="lore" style="font-size: 18px">O grupo desceu à refinaria de Kadingir atrás de um sinal que não devia existir. As válvulas foram fechadas a tempo, e o portal se abriu. Do outro lado, o calor tem voz.</p>
            <div style="display: flex; gap: 10px; align-items: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></svg><span style="font-size: 17px">Refinaria de Kadingir · além do portal</span></div>
            <div style="display: flex; flex-direction: column; gap: 8px">
              <span class="eb">Objetivos conhecidos</span>
              <p style="font-size: 17px; display: flex; gap: 10px"><span class="c-praetor">■</span>Chegar à refinaria</p>
              <p style="font-size: 17px; display: flex; gap: 10px"><span class="c-praetor">■</span>Fechar as válvulas antes da explosão</p>
              <p style="font-size: 17px; display: flex; gap: 10px"><span class="c-praetor">■</span>Atravessar o portal de Kadingir</p>
              <p class="mut" style="font-size: 17px; display: flex; gap: 10px"><span>□</span>O Mestre revela o próximo objetivo</p>
            </div>
          </div>
          <div style="flex: 2 1 240px; display: flex; flex-direction: column; gap: 14px">
            <div class="at" style="align-items: flex-start; padding: 14px"><span class="k">Nível do grupo</span><span class="v" style="font-size: 34px">03</span></div>
            <div style="display: flex; flex-direction: column; gap: 6px">
              <div style="display: flex; justify-content: space-between"><span class="eb">Pontos de Marco</span><span class="mono" style="font-size: 15px">18 / 26</span></div>
              <div class="trk honra lg"><b style="width: 69%"></b></div>
              <span class="mut" style="font-size: 14px">Visível porque o Mestre liberou</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px">
              <span class="eb">Quem estava lá</span>
              <div style="display: flex; gap: 8px; flex-wrap: wrap"><span class="chip">Rhea</span><span class="chip ouro">Kael</span><span class="chip urdak">Ilya</span></div>
            </div>
          </div>
        </div>
      </section>

      <aside style="flex: 1 1 340px; max-width: 420px; display: flex; flex-direction: column; gap: 16px">
        <a href="/livro/ato-2/capitulo-5" class="pn heat" style="display: flex; flex-direction: column; min-height: 200px; justify-content: flex-end">
          <img class="img" src="/img/argent-dnur.jpg" alt="" style="position: absolute; inset: 0">
          <div class="fade-b"></div>
          <div style="position: relative; padding: 18px; display: flex; flex-direction: column; gap: 6px">
            <span class="eb" style="color: var(--osso)">Do Livro</span>
            <b class="hc" style="font-size: 24px">Cap. 5 · parte 1 publicada</b>
            <span style="font-weight: 700; font-size: 15px; letter-spacing: .14em; text-transform: uppercase">Ler o capítulo ›</span>
          </div>
        </a>

        <section class="pn metal" style="padding: 20px; display: flex; flex-direction: column; gap: 14px" aria-label="Quadro da Base Tycho">
          <div style="display: flex; justify-content: space-between; align-items: center"><h2 class="hc" style="font-size: 22px">Quadro da Base Tycho</h2><span class="mono c-ouro" style="font-size: 15px">06:14 BASE</span></div>
          <div class="orn"><i></i></div>
          <span class="eb">Honra</span>
          <div style="display: grid; grid-template-columns: 56px 1fr 96px; gap: 8px; align-items: center; font-size: 16px">
            <b>Rhea</b><div class="trk honra"><b style="width: 62%"></b></div><span class="mono c-ouro" style="font-size: 14px">+2 RESP.</span>
            <b>Kael</b><div class="trk"><b style="width: 31%"></b></div><span class="mono c-alerta" style="font-size: 14px">−3 TEMIDO</span>
            <b>Ilya</b><div class="trk honra"><b style="width: 50%; opacity: .5"></b></div><span class="mono mut" style="font-size: 14px">0 NEUTRO</span>
          </div>
          <div class="hr"></div>
          <span class="eb">Prisão</span>
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; background: #0C0A09; border: 1px solid var(--sangue)">
            <span><b style="font-size: 17px">Cela 2 · Kael</b><span class="mut" style="display: block; font-size: 14px">Infração leve · 1 min real = 1 h de jogo</span></span>
            <span class="mono c-alerta" style="font-size: 20px; font-weight: 700">02:00</span>
          </div>
          <div class="hr"></div>
          <span class="eb">Rancho da Tropa · hoje</span>
          <p style="font-size: 16px">Ensopado da cratera · pão de ração tostado · café da máquina 3</p>
        </section>
      </aside>
    </div>
  </main>
</div>
</template>
