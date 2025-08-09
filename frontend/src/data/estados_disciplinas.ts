// Dados dos estados brasileiros
export const estadosBrasil = [
  { sigla: 'AC', nome: 'Acre' },
  { sigla: 'AL', nome: 'Alagoas' },
  { sigla: 'AP', nome: 'Amapá' },
  { sigla: 'AM', nome: 'Amazonas' },
  { sigla: 'BA', nome: 'Bahia' },
  { sigla: 'CE', nome: 'Ceará' },
  { sigla: 'DF', nome: 'Distrito Federal' },
  { sigla: 'ES', nome: 'Espírito Santo' },
  { sigla: 'GO', nome: 'Goiás' },
  { sigla: 'MA', nome: 'Maranhão' },
  { sigla: 'MT', nome: 'Mato Grosso' },
  { sigla: 'MS', nome: 'Mato Grosso do Sul' },
  { sigla: 'MG', nome: 'Minas Gerais' },
  { sigla: 'PA', nome: 'Pará' },
  { sigla: 'PB', nome: 'Paraíba' },
  { sigla: 'PR', nome: 'Paraná' },
  { sigla: 'PE', nome: 'Pernambuco' },
  { sigla: 'PI', nome: 'Piauí' },
  { sigla: 'RJ', nome: 'Rio de Janeiro' },
  { sigla: 'RN', nome: 'Rio Grande do Norte' },
  { sigla: 'RS', nome: 'Rio Grande do Sul' },
  { sigla: 'RO', nome: 'Rondônia' },
  { sigla: 'RR', nome: 'Roraima' },
  { sigla: 'SC', nome: 'Santa Catarina' },
  { sigla: 'SP', nome: 'São Paulo' },
  { sigla: 'SE', nome: 'Sergipe' },
  { sigla: 'TO', nome: 'Tocantins' }
];

// Disciplinas disponíveis (sem duplicatas)
export const disciplinasDisponiveis = [
  // Disciplinas Básicas (Fundamental I, II e Médio)
  { nome: 'Matemática', categoria: 'Básica' },
  { nome: 'Português', categoria: 'Básica' },
  { nome: 'História', categoria: 'Básica' },
  { nome: 'Geografia', categoria: 'Básica' },
  { nome: 'Ciências', categoria: 'Básica' },
  { nome: 'Arte', categoria: 'Básica' },
  { nome: 'Educação Física', categoria: 'Básica' },
  { nome: 'Inglês', categoria: 'Básica' },
  { nome: 'Espanhol', categoria: 'Básica' },
  { nome: 'Filosofia', categoria: 'Básica' },
  { nome: 'Sociologia', categoria: 'Básica' },
  { nome: 'Literatura', categoria: 'Básica' },
  { nome: 'Física', categoria: 'Básica' },
  { nome: 'Química', categoria: 'Básica' },
  { nome: 'Biologia', categoria: 'Básica' },
  { nome: 'Redação', categoria: 'Básica' },
  
  // Ensino Superior
  { nome: 'Cálculo', categoria: 'Ensino Superior' },
  { nome: 'Álgebra Linear', categoria: 'Ensino Superior' },
  { nome: 'Estatística', categoria: 'Ensino Superior' },
  { nome: 'Física I', categoria: 'Ensino Superior' },
  { nome: 'Física II', categoria: 'Ensino Superior' },
  { nome: 'Química Geral', categoria: 'Ensino Superior' },
  { nome: 'Química Orgânica', categoria: 'Ensino Superior' },
  { nome: 'Biologia Celular', categoria: 'Ensino Superior' },
  { nome: 'Anatomia', categoria: 'Ensino Superior' },
  { nome: 'Fisiologia', categoria: 'Ensino Superior' },
  { nome: 'Programação', categoria: 'Ensino Superior' },
  { nome: 'Algoritmos', categoria: 'Ensino Superior' },
  { nome: 'Estrutura de Dados', categoria: 'Ensino Superior' },
  { nome: 'Banco de Dados', categoria: 'Ensino Superior' },
  { nome: 'Redes de Computadores', categoria: 'Ensino Superior' },
  { nome: 'Direito Civil', categoria: 'Ensino Superior' },
  { nome: 'Direito Penal', categoria: 'Ensino Superior' },
  { nome: 'Direito Constitucional', categoria: 'Ensino Superior' },
  { nome: 'Contabilidade', categoria: 'Ensino Superior' },
  { nome: 'Administração', categoria: 'Ensino Superior' },
  { nome: 'Marketing', categoria: 'Ensino Superior' },
  { nome: 'Economia', categoria: 'Ensino Superior' },
  { nome: 'Psicologia', categoria: 'Ensino Superior' },
  { nome: 'Pedagogia', categoria: 'Ensino Superior' },
  
  // Outros
  { nome: 'Música', categoria: 'Outro' },
  { nome: 'Teatro', categoria: 'Outro' },
  { nome: 'Dança', categoria: 'Outro' },
  { nome: 'Pintura', categoria: 'Outro' },
  { nome: 'Desenho', categoria: 'Outro' },
  { nome: 'Fotografia', categoria: 'Outro' },
  { nome: 'Culinária', categoria: 'Outro' },
  { nome: 'Meditação', categoria: 'Outro' },
  { nome: 'Yoga', categoria: 'Outro' },
  { nome: 'Pilates', categoria: 'Outro' },
  { nome: 'Natação', categoria: 'Outro' },
  { nome: 'Tênis', categoria: 'Outro' },
  { nome: 'Futebol', categoria: 'Outro' },
  { nome: 'Vôlei', categoria: 'Outro' },
  { nome: 'Basquete', categoria: 'Outro' }
];

// Função para obter disciplinas por categoria
export const getDisciplinasPorCategoria = (categoria: string) => {
  return disciplinasDisponiveis.filter(d => d.categoria === categoria);
};

// Função para obter todas as categorias
export const getCategorias = () => {
  const categorias = disciplinasDisponiveis.map(d => d.categoria);
  return categorias.filter((categoria, index) => categorias.indexOf(categoria) === index);
};
