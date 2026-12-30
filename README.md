# කළු කුමාරයාගේ වලව්ව

A 3D story game for the browser, set in 1905 around Maduwanwela Walawwa, Kolonna, Sri Lanka. It runs on Android phones, iPhones, tablets and computers. Nothing to install.

## Play

Open the GitHub Pages address of this repository:

`https://<user name>.github.io/<repository name>/`

On a phone, turn it sideways. "Add to Home Screen" opens it like an app.

## Publish

1. Push these files to a GitHub repository.
2. Repository **Settings → Pages → Deploy from a branch → main, / (root) → Save**.
3. Wait a minute or two, then open the address shown there.

**Never upload `.env`.** It holds a private API key. `.gitignore` leaves it out when you use git, but dragging the folder into the GitHub website does not follow `.gitignore`. The game does not need the key.

## Real and invented

The walawwa, the Disawe, the Panamura elephant kraal, the villages and the shape of the land are real. The story, Sirimal, Menika, Subaris, Grayson, Celestina, the bandit Wal Banda and his gang, the gambling house, the bungalow and all dialogue are invented. Roads come from today's map, and distances are one tenth of real life.

## Credits

- Map data © OpenStreetMap contributors, ODbL
- Elevation: Terrain Tiles on AWS (Mapzen/Tilezen and its sources)
- Bodies of the people: made with MPFB / MakeHuman base mesh (CC0), dressed, painted and reduced for this game
- three.js r160, MIT licence (`lib/three.min.js`)
- Voices are synthetic, made with Gemini
