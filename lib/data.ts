export type Questao = { id: number; materia: string; enunciado: string; alt: string[]; certa: number; comentario: string }
export type Card = { id: number; materia: string; frente: string; verso: string }

export const MATERIAS = ['Direito Constitucional', 'Direito Penal', 'Direito Processual Penal', 'Direito Administrativo']

export const QUESTOES: Questao[] = [
  { id: 1, materia: MATERIAS[0], enunciado: 'Segundo a Constituição Federal, a prática do racismo constitui crime:', alt: ['afiançável e prescritível', 'inafiançável e imprescritível', 'afiançável e imprescritível', 'inafiançável e prescritível'], certa: 1, comentario: 'Art. 5º, XLII, CF/88: crime inafiançável e imprescritível, sujeito à pena de reclusão.' },
  { id: 2, materia: MATERIAS[1], enunciado: 'Considera-se consumado o crime quando:', alt: ['o agente inicia a execução, mas é impedido por circunstâncias alheias à sua vontade', 'nele se reúnem todos os elementos de sua definição legal', 'o agente desiste voluntariamente de prosseguir', 'o resultado é mais grave que o pretendido'], certa: 1, comentario: 'Art. 14, I, do Código Penal. A alternativa A descreve a tentativa e a C, a desistência voluntária.' },
  { id: 3, materia: MATERIAS[2], enunciado: 'Estando o indiciado solto, o prazo-regra para a conclusão do inquérito policial é de:', alt: ['10 dias', '15 dias', '30 dias', '60 dias'], certa: 2, comentario: 'Art. 10 do CPP: 10 dias se o indiciado estiver preso e 30 dias se estiver solto.' },
  { id: 4, materia: MATERIAS[3], enunciado: 'Não é princípio expresso no caput do art. 37 da Constituição Federal:', alt: ['Legalidade', 'Razoabilidade', 'Publicidade', 'Eficiência'], certa: 1, comentario: 'Os expressos são legalidade, impessoalidade, moralidade, publicidade e eficiência (LIMPE). A razoabilidade é implícita.' },
]

export const CARDS: Card[] = [
  { id: 1, materia: MATERIAS[3], frente: 'Quais são os princípios expressos no caput do art. 37 da CF?', verso: 'LIMPE: Legalidade, Impessoalidade, Moralidade, Publicidade e Eficiência.' },
  { id: 2, materia: MATERIAS[2], frente: 'Prazo do inquérito policial (regra do CPP)?', verso: '10 dias com indiciado preso; 30 dias com indiciado solto (art. 10).' },
  { id: 3, materia: MATERIAS[1], frente: 'Quando o crime é consumado?', verso: 'Quando nele se reúnem todos os elementos de sua definição legal (art. 14, I, CP).' },
  { id: 4, materia: MATERIAS[0], frente: 'Natureza do crime de racismo na CF?', verso: 'Inafiançável e imprescritível (art. 5º, XLII).' },
  { id: 5, materia: MATERIAS[2], frente: 'O que é flagrante impróprio?', verso: 'O agente é perseguido, logo após o crime, em situação que faça presumir ser o autor (art. 302, III, CPP).' },
]