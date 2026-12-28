// A chave publicável do Supabase é feita para ficar no navegador. Ela só dá acesso ao canal de tempo real:
// o projeto não tem nenhuma tabela.
export const URL_TEMPO_REAL = import.meta.env.VITE_SUPABASE_URL || 'https://gkowblofypqrmcldzxnj.supabase.co';
export const CHAVE = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_-5eG6tnQ1272Jx74x3o4wA_E6z94xdZ';
