# 🌐 ConectaONGs - Portal de Busca e Apoio a ONGs

O **ConectaONGs** é uma plataforma moderna e interativa desenvolvida em React, TypeScript e Tailwind CSS v4, projetada para conectar cidadãos e doadores a Organizações Não Governamentais (ONGs) locais e suas necessidades mais urgentes. 

Através de um mapa interativo, os usuários podem localizar facilmente as ONGs de sua região, conhecer seus projetos, e identificar recursos ou donativos prioritários que podem doar (como alimentos, agasalhos, produtos de higiene ou apoio financeiro).

---

## 🚀 Principais Funcionalidades

### 🗺️ 1. Mapa Interativo (Leaflet)
* **Visualização Georreferenciada:** Exibição de marcadores personalizados para cada ONG com base em suas coordenadas de GPS.
* **Transições Fluídas (FlyTo):** Ao selecionar uma ONG na lista de busca, o mapa centraliza automaticamente com uma animação suave de zoom.
* **Marcadores Pulsantes Animados:** Ícones customizados com efeito de onda (*pulse*) que se destacam visualmente para as ONGs selecionadas ou sob efeito de foco (*hover*).
* **Filtros por Proximidade:** Facilidade para visualizar quais organizações atuam em bairros específicos.

### 🔍 2. Busca Flutuante Inteligente
* **Pesquisa Dinâmica:** Permite filtrar instantaneamente as ONGs cadastradas por nome, categoria de atuação (ex: *Proteção Animal*, *Apoio Alimentar*, *Educação*) ou bairro.
* **Sugestões em Tempo Real:** Resultados rápidos que aparecem logo abaixo da caixa de texto conforme o usuário digita.

### 🔒 3. Portal Administrativo para ONGs
* **Autenticação Segura:** Login e cadastro protegidos com controle de sessão persistente no navegador via tokens JWT.
* **Painel de Controle Exclusivo:** Cada ONG possui um painel próprio onde pode atualizar seus dados de contato, endereço, localização no mapa e necessidades.
* **Gestão Dinâmica de Necessidades (CRUD):**
  * Cadastro de itens demandados (ex: "Ração para cães", "Mantas").
  * Classificação por categorias e definição de quantidade necessária.
  * Atribuição de nível de urgência (**Alta**, **Média**, **Baixa**), com destaque visual de cores.

### 📬 4. Autocadastro com Consulta de CEP Integrada
* **Preenchimento Automático:** Ao digitar o CEP na etapa de cadastro ou edição, o sistema consulta a API do **ViaCEP** de forma assíncrona para autopreencher o endereço (rua, bairro e cidade), reduzindo erros de cadastro.

---

## 🛠️ Stack Tecnológica

* **Core:** [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
* **Compilação e Tooling:** [Vite 8](https://vite.dev/) & [React Compiler](https://react.dev/learn/react-compiler) (otimização automática de memoization em tempo de compilação via Babel plugin)
* **Estilização:** [Tailwind CSS v4](https://tailwindcss.com/) (com a nova engine de alta performance)
* **Biblioteca de Mapas:** [Leaflet.js](https://leafletjs.com/) & [@types/leaflet](https://www.npmjs.com/package/@types/leaflet)
* **Validação de Formulários:** [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/) (garantia de integridade de dados e feedback imediato de validação no formulário de cadastro)
* **Comunicação com API:** [Axios](https://axios-http.com/) (com interceptores configurados para injeção automática de tokens JWT de autorização)
* **Ícones:** [Lucide React](https://lucide.dev/)
* **Linter de Performance:** [Oxlint (Oxc)](https://oxc.rs/) - Linter ultrarrápido escrito em Rust que substitui o ESLint tradicional neste projeto

---

## 📂 Estrutura de Pastas do Projeto

```bash
ongs-fe/
├── dist/                     # Arquivos otimizados para produção
├── public/                   # Arquivos estáticos (ícones, favicons, etc.)
└── src/
    ├── app/
    │   ├── data/
    │   │   └── mockOngs.ts   # Tipagens (interfaces Ong/Necessity) e dados mockados para fallback offline
    │   └── services/
    │       ├── api.ts        # Configuração do Axios com interceptor de tokens JWT
    │       └── cep.service.ts# Integração com a API ViaCEP para busca dinâmica de endereço
    ├── components/
    │   ├── AdminDashboard.tsx# Painel exclusivo de controle e gestão de necessidades da ONG logada
    │   ├── CityMap.tsx       # Componente Leaflet customizado do mapa de Bragança Paulista
    │   ├── FloatingSearch.tsx# Caixa de busca flutuante inteligente
    │   ├── Navbar.tsx        # Menu e barra de navegação principal
    │   ├── OngCard.tsx       # Mini-card visual de cada ONG
    │   ├── OngModal.tsx      # Modal detalhado contendo a lista de necessidades e contatos da ONG
    │   └── ProtectedRoute.tsx# Guardião de rotas para assegurar páginas privadas das ONGs
    ├── pages/
    │   ├── Home.tsx          # Portal público principal (mapa + busca)
    │   ├── Login.tsx         # Página de autenticação das ONGs
    │   └── Register.tsx      # Formulário avançado de cadastro de ONGs
    ├── App.tsx               # Configuração do React Router v7 para rotas públicas e privadas
    ├── index.css             # Estilos globais e customizações de mapas Leaflet Dark Theme
    └── main.tsx              # Ponto de entrada da aplicação
```

---

## ⚙️ Configuração do Ambiente e Instalação

### Pré-requisitos
* Ter o **Node.js** instalado (versão v18 ou superior recomendada).
* Ter um gerenciador de pacotes como o **npm** ou **yarn**.

### Passo a Passo

1. **Clonar o Repositório**
   ```bash
   git clone <url-do-repositorio-fe>
   cd ongs-fe
   ```

2. **Instalar Dependências**
   ```bash
   npm install
   ```

3. **Configurar Variáveis de Ambiente**
   Crie um arquivo `.env` na raiz do projeto (se já não houver um) e insira a URL da API do backend. Exemplo:
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```

4. **Executar em Modo de Desenvolvimento**
   ```bash
   npm run dev
   ```
   *O projeto será aberto por padrão em `http://localhost:5173` ou conforme indicado no console.*

5. **Executar o Linter (Oxlint)**
   Para verificar problemas e boas práticas de código de forma extremamente rápida:
   ```bash
   npm run lint
   ```

6. **Gerar Versão de Produção (Build)**
   ```bash
   npm run build
   ```
   *O build será compilado na pasta `dist/` com todos os recursos otimizados pelo React Compiler e Vite.*

---

## 🛡️ Licença

Este projeto está licenciado sob a licença **MIT**. Consulte o arquivo LICENSE para obter mais informações.

---

<p align="center">
  Desenvolvido com 💙 para conectar quem quer ajudar a quem precisa de apoio.
</p>
