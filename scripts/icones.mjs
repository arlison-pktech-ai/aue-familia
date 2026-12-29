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
  corrida: 'running-shoe', torta: 'pie-slice', bombinha: 'unlit-bomb', impostor: 'spy', banana: 'banana-peeled', bandeira: 'checkered-flag', caveira: 'skull-crossed-bones', vida: 'hearts', mao: 'button-finger', fala: 'megaphone', olho: 'semi-closed-eye', puxa: 'sprint',
  // temas
  misturado: 'card-random', familia: 'family-house', natal: 'pine-tree', brasil: 'brazil-flag', mundo: 'earth-america', ciencia: 'microscope', musica: 'musical-notes', brinde: 'champagne-cork', mesa: 'hot-meal', amazonia: 'frog', pegadinha: 'light-bulb', tunel: 'audio-cassette',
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
  // dois bonecos puxando a corda, com a fita no meio
  cabo: '<path d="M22 232h468v34H22z"/><path d="M232 180h48v138h-48z"/><circle cx="66" cy="146" r="46"/><circle cx="446" cy="146" r="46"/><path d="M58 206l58-14 104 40-10 36-86-22 34 88 82 92-34 34-96-84zM454 206l-58-14-104 40 10 36 86-22-34 88-82 92 34 34 96-84z"/><path d="M104 322l44 30-52 108-48-14zM408 322l-44 30 52 108 48-14z"/>',
};
const usados = Object.entries(NOMES).map(([k, n]) => {
  const i = fonte.icons[n];
  if (!i) throw new Error(`ícone não existe: ${n}`);
  return `  ${k}: ${JSON.stringify(i.body.replace(/fill="currentColor"/g, '').replace(/ +\/>/g, '/>'))},`;
});
writeFileSync(new URL('../src/icones.js', import.meta.url), `// Gerado por scripts/icones.mjs. Ícones de game-icons.net, por Lorc, Delapouite e colaboradores, licença CC BY 3.0.\nexport const ICONES = {\n${usados.join('\n')}
${Object.entries(PROPRIOS).map(([k, b]) => `  ${k}: ${JSON.stringify(b)},`).join('\n')}\n};\n`);
