# Bot de Reuniões com IA

Sistema inteligente de ata de reuniões desenvolvido para o Ministério do Ensino Superior de Angola. Este projeto utiliza Next.js, React e Inteligência Artificial para capturar, transcrever e gerar automaticamente atas de reunião a partir de vídeo e áudio em tempo real.

## 🚀 Funcionalidades

- **Captura de Vídeo e Áudio**: Gravação em tempo real de reuniões através da câmera e microfone do sistema
- **Transcrição Automática**: Conversão de áudio em texto usando Whisper (OpenAI)
- **Geração Inteligente de Atas**: Criação automática de atas estruturadas usando GPT-4
- **Interface Moderna**: Design responsivo e intuitivo
- **Exportação de Atas**: Download das atas geradas em formato texto

## 📋 Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Chave de API da OpenAI (para transcrição e geração de atas)

## 🛠️ Instalação

1. Clone o repositório ou navegue até o diretório do projeto:
```bash
cd meeting-bot-ia
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

4. Edite o arquivo `.env` e adicione sua chave da OpenAI:
```
OPENAI_API_KEY=sua_chave_aqui
```

Para obter uma chave da OpenAI:
- Acesse https://platform.openai.com/api-keys
- Crie uma conta ou faça login
- Gere uma nova chave de API

## 🎯 Como Usar

1. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

2. Abra o navegador em [http://localhost:3000](http://localhost:3000)

3. Permita o acesso à câmera e microfone quando solicitado

4. Clique em "Iniciar Gravação" para começar a gravar a reunião

5. Após terminar, clique em "Parar Gravação"

6. O sistema irá automaticamente:
   - Transcrever o áudio
   - Gerar uma ata estruturada
   - Exibir o resultado na tela

7. Você pode fazer download da ata clicando no botão "Download"

## 📁 Estrutura do Projeto

```
meeting-bot-ia/
├── app/
│   ├── api/
│   │   ├── transcribe/      # API para transcrição de áudio
│   │   └── generate-minutes/ # API para geração de atas
│   ├── layout.tsx           # Layout principal
│   └── page.tsx             # Página inicial
├── components/
│   ├── VideoRecorder.tsx    # Componente de gravação
│   └── MeetingMinutes.tsx   # Componente de exibição de ata
├── lib/
│   └── ai.ts                # Funções de IA
├── types/
│   └── meeting.ts           # Tipos TypeScript
└── public/                  # Arquivos estáticos
```

## 🔧 Tecnologias Utilizadas

- **Next.js 16**: Framework React com App Router
- **TypeScript**: Tipagem estática
- **Tailwind CSS**: Estilização
- **OpenAI API**: 
  - Whisper para transcrição de áudio
  - GPT-4 para geração de atas
- **Lucide React**: Ícones
- **date-fns**: Manipulação de datas

## 📝 Estrutura da Ata Gerada

A ata gerada inclui automaticamente:
- Título da reunião
- Data
- Lista de participantes
- Pauta da reunião
- Resumo executivo
- Principais pontos discutidos
- Decisões tomadas
- Itens de ação com responsáveis
- Próximos passos

## 🔒 Segurança

- As gravações são processadas localmente no navegador
- O áudio é enviado apenas para a API de transcrição
- Não armazenamos gravações permanentemente
- Certifique-se de manter sua chave da OpenAI segura

## 🚀 Deploy

Para fazer deploy em produção:

1. Configure as variáveis de ambiente no seu provedor de hospedagem
2. Build do projeto:
```bash
npm run build
```
3. Inicie o servidor:
```bash
npm start
```

## 📄 Licença

Este projeto foi desenvolvido para o Ministério do Ensino Superior de Angola.

## 🤝 Contribuições

Este é um projeto interno. Para sugestões ou melhorias, entre em contato com a equipe de desenvolvimento.

## ⚠️ Notas Importantes

- Requer conexão com internet para processar transcrições e gerar atas
- O uso da API da OpenAI pode gerar custos conforme o uso
- Certifique-se de ter permissões adequadas para gravar reuniões
- O sistema funciona melhor em ambientes com boa qualidade de áudio
