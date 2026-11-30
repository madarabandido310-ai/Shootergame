# Shootergame — Browser FPS prototype

Projeto de jogo 3D para navegador, com arena procedural e modo de treino local. O visual usa materiais e geometria gerados pelo próprio código; não há modelos, áudio ou texturas proprietárias incluídas.

## Estrutura

- `server.js` — servidor HTTP e salas WebSocket para partidas de até 2 jogadores.
- `public/index.html` — telas, menu, classes, opções e HUD base.
- `public/client.js` — câmera, movimentação, arena 3D, bots, armas, VFX e controles.
- `public/loadout.js` — arsenal e persistência da classe no navegador.
- `public/bo2-hud.js` — HUD responsivo e radar dinâmico.
- `package.json` — dependência `ws` e comando de inicialização.

## Executar localmente

Requer Node.js LTS.

```bash
npm install
npm start
```

Abra `http://localhost:3000`.

## Hospedar

Use um serviço que execute Node.js e WebSocket (por exemplo, Render):

- Build command: `npm install`
- Start command: `npm start`

O servidor usa `PORT` ou `SERVER_PORT` e escuta em `0.0.0.0`.

## Controles

### PC
- WASD: mover
- Mouse: mirar
- Clique esquerdo: disparar
- R: recarregar
- Shift: correr
- 1 / 2: trocar arma
- Q / E: utilitários
- V: faca
- Enter: renascer após eliminação
- Esc: sair da partida

### Celular
Use o analógico virtual para mover, arraste na área de jogo para mirar e os botões na tela para disparar, recarregar e usar os utilitários.

## Observações

- O modo online exige que o servidor Node.js esteja ativo; uma página estática do GitHub Pages não hospeda WebSocket.
- O modo online é um protótipo simples de 2 jogadores, não um sistema competitivo com anti-cheat.
- Os efeitos e modelos são procedurais e leves para facilitar a execução em dispositivos modestos.
