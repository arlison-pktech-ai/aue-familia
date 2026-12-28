// Gera src/icones.js com os ícones usados no app. Fonte: game-icons.net (CC BY 3.0).
// Para trocar ou incluir um ícone: npm i --no-save @iconify-json/game-icons && node scripts/icones.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const fonte = createRequire(import.meta.url)('@iconify-json/game-icons/icons.json');
const NOMES = {
  // jogadores
  papagaio: 'parrot-head', tucano: 'toucan', flamingo: 'flamingo', pinguim: 'penguin', coruja: 'owl', tigre: 'tiger-head', leao: 'lion', panda: 'panda',
  jacare: 'croc-jaws', golfinho: 'dolphin', polvo: 'octopus', abelha: 'bee', tartaruga: 'sea-turtle', macaco: 'monkey', raposa: 'fox-head',
  elefante: 'elephant-head', unicornio: 'unicorn', dino: 'dinosaur-rex', abacaxi: 'pineapple', guitarra: 'guitar', bobo: 'jester-hat', ninja: 'ninja-head',
  pirata: 'pirate-captain', astronauta: 'astronaut-helmet',
  // jogos
  quiz: 'brain', bingo: 'marbles', desenho: 'pencil', mimica: 'drama-masks', mosca: 'bullseye', quem: 'three-friends', loteria: 'perspective-dice-six-faces-random', podio: 'podium-winner', virada: 'firework-rocket', stop: 'stop-sign',
  // temas
  misturado: 'card-random', familia: 'family-house', natal: 'pine-tree', brasil: 'brazil-flag', mundo: 'earth-america', ciencia: 'microscope', musica: 'musical-notes', brinde: 'champagne-cork', mesa: 'hot-meal',
  pata: 'paw-print', acao: 'run', profissao: 'chef-toque', filme: 'clapperboard', objeto: 'umbrella', esporte: 'soccer-ball', comida: 'pizza-slice', lugar: 'treasure-map', personagem: 'cape', festa: 'party-popper',
  nome: 'talk', praia: 'beach-ball', marca: 'price-tag', tio: 'mustache', presente: 'present',
  // reações
  palmas: 'high-five', coracao: 'hearts', fogo: 'flame',
  // interface
  aposta: 'two-coins', certo: 'check-mark', errado: 'cross-mark', estrela: 'round-star', raio: 'focused-lightning', coringa: 'card-joker', controle: 'gamepad', relogio: 'stopwatch', pausa: 'pause-button', trofeu: 'trophy', coroa: 'crown', borracha: 'soap', seta: 'plain-arrow',
  ajustes: 'gears', cheia: 'expand', tocar: 'play-button', proxima: 'next-button', cadeado: 'padlock', celular: 'smartphone', tonto: 'knocked-out-stars', brilho: 'sparkles', bomba: 'spiky-explosion',
};
// desenhados para o app
const PROPRIOS = {
};
const usados = Object.entries(NOMES).map(([k, n]) => {
  const i = fonte.icons[n];
  if (!i) throw new Error(`ícone não existe: ${n}`);
  return `  ${k}: ${JSON.stringify(i.body.replace(/fill="currentColor"/g, '').replace(/ +\/>/g, '/>'))},`;
});
writeFileSync(new URL('../src/icones.js', import.meta.url), `// Gerado por scripts/icones.mjs. Ícones de game-icons.net, por Lorc, Delapouite e colaboradores, licença CC BY 3.0.\nexport const ICONES = {\n${usados.join('\n')}
${Object.entries(PROPRIOS).map(([k, b]) => `  ${k}: ${JSON.stringify(b)},`).join('\n')}\n};\n`);
