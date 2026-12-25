// node tools/credits-list.mjs   writes songs/CREDITS.md from the CREDIT of every song that is not ours. tools/credits.mjs compares them with their source pages
import fs from 'node:fs';
const ROOT = new URL('../songs/', import.meta.url), rows = [];
for (const a of fs.readdirSync(ROOT).sort()) { const f = new URL(a + '/album.json', ROOT); if (!fs.existsSync(f)) continue; const A = JSON.parse(fs.readFileSync(f)); for (const t of A.tracks) { const { CREDIT: c, TITLE } = await import(new URL(`${a}/${t}.js`, ROOT)); if (c) rows.push(`| ${TITLE} | ${c.composer} | ${c.by} | ${/^http/.test(c.source) ? `[Mutopia](${c.source})` : c.source} | ${c.licence} |`); } }
fs.writeFileSync(new URL('CREDITS.md', ROOT), `# Borrowed music

The code of this project is under the AGPL (see \`LICENSE\`). The music below is not ours and keeps its own licence. That goes for the scores in the \`midi\` folders, and where the licence is CC BY-SA also for our performance of the piece. The scores are unchanged; touch, timing, pedal and instruments are added when a piece is played. Every other song was written for this project.

| Piece | Composer | Score by | Source | Licence |
|---|---|---|---|---|
${rows.join('\n')}

Licences: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [CC0](https://creativecommons.org/publicdomain/zero/1.0/)
`); console.log(rows.length, 'pieces');
