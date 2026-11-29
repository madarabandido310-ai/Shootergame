# BO2 Online — Browser Prototype (fan-made)

## Estrutura do repositório
`package.json`, `server.js`, `render.yaml`, `README.md` e a pasta `public/` ficam diretamente na raiz. O site está dentro de `public/`.

## Executar
Instale Node.js LTS, rode `npm install` e depois `npm start`. Abra `http://localhost:3000`.

## Hospedagem
Use uma hospedagem Node.js com WebSocket. Start command: `npm start`. O servidor aceita `SERVER_PORT` ou `PORT` e escuta em `0.0.0.0`.

## Multiplayer
Crie sala, compartilhe o código de 4 caracteres e o outro jogador entra pelo mesmo site. Limite de 2 jogadores.

## Controles
Teclado/mouse: WASD, mouse mira, clique dispara, R recarrega, Shift corre.
Gamepad: analógico esquerdo move, direito mira, RT/R2 dispara, X/Quadrado recarrega. O mapeamento depende do navegador/controle.

## Limitações
Arena 3D placeholder e multiplayer básico. Ainda requer testes de conexão, sincronização, reconexão e balanceamento. Não inclui arquivos proprietários de Call of Duty: Black Ops II.
