export interface Necessity {
  id: string;
  item: string;
  category: 'Alimentos' | 'Roupas' | 'Higiene' | 'Financeiro' | 'Outros';
  quantityNeeded: string;
  urgency: 'Alta' | 'Média' | 'Baixa';
}

export interface Ong {
  id: string;
  name: string;
  description: string;
  category: string;
  neighborhood: string;
  lat: number; // GPS latitude
  lng: number; // GPS longitude
  contactPhone: string;
  contactEmail: string;
  address: string;
  cnpj?: string; // Optional CNPJ number
  cep?: string; // Optional CEP
  number?: string; // Optional Building Number
  necessities: Necessity[];
}

export const INITIAL_ONGS: Ong[] = [
  {
    id: '1',
    name: 'Patas Felizes',
    description: 'Abrigo de animais que resgata, cuida, vacina e encaminha cães e gatos de rua para adoção responsável em Bragança Paulista.',
    category: 'Proteção Animal',
    neighborhood: 'Jardim Santa Helena',
    lat: -22.9550,
    lng: -46.5520,
    contactPhone: '(11) 99888-1122',
    contactEmail: 'contato@patasfelizes.org',
    address: 'Rua das Flores, 450 - Jardim Santa Helena, Bragança Paulista - SP',
    cep: '12914-430',
    number: '450',
    necessities: [
      { id: '1-1', item: 'Ração para Cães Adultos', category: 'Alimentos', quantityNeeded: '150 kg', urgency: 'Alta' },
      { id: '1-2', item: 'Ração para Gatinhos', category: 'Alimentos', quantityNeeded: '50 kg', urgency: 'Alta' },
      { id: '1-3', item: 'Mantas e Cobertores', category: 'Roupas', quantityNeeded: '30 unidades', urgency: 'Média' },
      { id: '1-4', item: 'Shampoo Antipulgas', category: 'Higiene', quantityNeeded: '10 frascos', urgency: 'Baixa' }
    ]
  },
  {
    id: '2',
    name: 'Prato Cheio',
    description: 'Banco de alimentos focado no combate à fome, que distribui cestas básicas e serve refeições quentes para famílias em extrema vulnerabilidade social em Bragança Paulista.',
    category: 'Apoio Alimentar',
    neighborhood: 'Centro',
    lat: -22.9519,
    lng: -46.5414,
    contactPhone: '(11) 98777-3344',
    contactEmail: 'doacoes@pratocheio.org',
    address: 'Av. Antônio Pires de Pinho, 1200 - Centro, Bragança Paulista - SP',
    cep: '12900-110',
    number: '1200',
    necessities: [
      { id: '2-1', item: 'Arroz e Feijão', category: 'Alimentos', quantityNeeded: '300 kg', urgency: 'Alta' },
      { id: '2-2', item: 'Óleo de Cozinha', category: 'Alimentos', quantityNeeded: '80 garrafas', urgency: 'Média' },
      { id: '2-3', item: 'Leite em Pó', category: 'Alimentos', quantityNeeded: '50 pacotes', urgency: 'Alta' },
      { id: '2-4', item: 'Recipientes Descartáveis para Sopa', category: 'Outros', quantityNeeded: '500 unidades', urgency: 'Alta' }
    ]
  },
  {
    id: '3',
    name: 'ONG Acolher',
    description: 'Casa de passagem e acolhimento para pessoas em situação de rua, oferecendo banho, alimentação, guarda de pertences e apoio para reinserção social em Bragança Paulista.',
    category: 'Ação Social',
    neighborhood: 'Jardim São Lourenço',
    lat: -22.9420,
    lng: -46.5350,
    contactPhone: '(11) 99666-5566',
    contactEmail: 'acolhimento@ongacolher.org',
    address: 'Rua da Solidariedade, 89 - Jardim São Lourenço, Bragança Paulista - SP',
    cep: '12908-410',
    number: '89',
    necessities: [
      { id: '3-1', item: 'Agasalhos e Cobertores', category: 'Roupas', quantityNeeded: '80 peças', urgency: 'Alta' },
      { id: '3-2', item: 'Sabonetes e Creme Dental', category: 'Higiene', quantityNeeded: '100 kits', urgency: 'Alta' },
      { id: '3-3', item: 'Toalhas de Banho', category: 'Roupas', quantityNeeded: '40 unidades', urgency: 'Média' },
      { id: '3-4', item: 'Apoio para Conserto do Chuveiro', category: 'Financeiro', quantityNeeded: 'R$ 600,00', urgency: 'Alta' }
    ]
  },
  {
    id: '4',
    name: 'EducaMais',
    description: 'Projeto social que oferece reforço escolar, oficinas de artes, música, esportes e inclusão digital para crianças e jovens da periferia no contraturno escolar em Bragança Paulista.',
    category: 'Educação e Cultura',
    neighborhood: 'Jardim Recreio',
    lat: -22.9600,
    lng: -46.5250,
    contactPhone: '(11) 98555-7788',
    contactEmail: 'diretoria@educamais.org',
    address: 'Alameda do Saber, 12 - Jardim Recreio, Bragança Paulista - SP',
    cep: '12910-140',
    number: '12',
    necessities: [
      { id: '4-1', item: 'Cadernos Universitários', category: 'Outros', quantityNeeded: '100 unidades', urgency: 'Média' },
      { id: '4-2', item: 'Lápis de Cor e Canetinhas', category: 'Outros', quantityNeeded: '50 caixas', urgency: 'Baixa' },
      { id: '4-3', item: 'Resmas de Papel A4', category: 'Outros', quantityNeeded: '20 caixas', urgency: 'Alta' },
      { id: '4-4', item: 'Contribuição para Banda Larga (Internet)', category: 'Financeiro', quantityNeeded: 'R$ 200,00 / mês', urgency: 'Média' }
    ]
  },
  {
    id: '5',
    name: 'Lar Viver Bem',
    description: 'Instituição de longa permanência que acolhe idosos em situação de abandono, promovendo qualidade de vida, cuidados de enfermagem e atividades cognitivas em Bragança Paulista.',
    category: 'Cuidado ao Idoso',
    neighborhood: 'Vila Garcia',
    lat: -22.9720,
    lng: -46.5450,
    contactPhone: '(11) 99444-9900',
    contactEmail: 'lar@viverbem.org',
    address: 'Av. da Paz, 777 - Vila Garcia, Bragança Paulista - SP',
    cep: '12916-200',
    number: '777',
    necessities: [
      { id: '5-1', item: 'Fraldas Geriátricas G e GG', category: 'Higiene', quantityNeeded: '1000 unidades', urgency: 'Alta' },
      { id: '5-2', item: 'Produtos de Limpeza Concentrados', category: 'Higiene', quantityNeeded: '40 galões', urgency: 'Média' },
      { id: '5-3', item: 'Jogos de Tabuleiro (Xadrez, Dama)', category: 'Outros', quantityNeeded: '10 conjuntos', urgency: 'Baixa' },
      { id: '5-4', item: 'Suplementos Alimentares (Ensure)', category: 'Alimentos', quantityNeeded: '60 latas', urgency: 'Alta' }
    ]
  }
];
