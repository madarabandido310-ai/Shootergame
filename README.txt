BO2 Online — Menu + Create-a-Class update

FILES
- Public/index.html: replace the current Public/index.html with this file.
- Public/loadout.js: upload into Public/ (new file).
- apply-client-loadout.js: upload into repository root (new file).
- apply-server-weapons.js: upload into repository root (new file).

RENDER BUILD COMMAND
Use:
yarn install && node apply-client-loadout.js && node apply-server-weapons.js

START COMMAND
node server.js

WHAT'S INCLUDED
- Start screen and BO2-inspired multiplayer menu based on your screenshots (new original CSS artwork, not copied game artwork).
- Online create/join screen, keeping the existing WebSocket client.
- Create-a-Class: primary, secondary, two utility slots, always-available knife.
- Expanded weapon categories and weapon choices.
- Original synthesized ambient menu audio and simple synthesized UI/utility effects.
- Build-time patchers add selected weapon magazine/fire-rate and server-side weapon damage/range tuning to the current client/server.

IMPORTANT
This remains a small fan-made prototype, not a full COD2/BO2 port. Weapon models, real grenade simulation, full multiplayer replication of utility effects, and original downloadable licensed audio packs are not included in this update. The menu artwork is CSS-generated and uses your screenshots as layout/style reference.
