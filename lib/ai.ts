import { openai } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

const meetingMinutesSchema = z.object({
  title: z.string().describe('Título da reunião'),
  date: z.string().describe('Data da reunião'),
  participants: z.array(z.string()).describe('Lista de participantes identificados'),
  agenda: z.array(z.string()).describe('Pontos da agenda discutidos'),
  summary: z.string().describe('Resumo executivo da reunião'),
  keyPoints: z.array(z.string()).describe('Principais pontos discutidos'),
  actionItems: z.array(z.object({
    description: z.string().describe('Descrição da ação'),
    assignee: z.string().describe('Responsável pela ação'),
    dueDate: z.string().describe('Prazo para conclusão (deixar vazio se não especificado)'),
    status: z.enum(['pending', 'in-progress', 'completed']).describe('Status da ação'),
  })).describe('Itens de ação identificados'),
  decisions: z.array(z.string()).describe('Decisões tomadas durante a reunião'),
  nextSteps: z.array(z.string()).describe('Próximos passos definidos'),
  suggestions: z.array(z.object({
    category: z.enum(['follow-up', 'improvement', 'action', 'best-practice', 'resource']).describe('Categoria da sugestão'),
    title: z.string().describe('Título da sugestão'),
    description: z.string().describe('Descrição detalhada da sugestão'),
    priority: z.enum(['high', 'medium', 'low']).describe('Prioridade da sugestão'),
    relatedTopic: z.string().describe('Tópico relacionado à sugestão (deixar vazio se não houver)'),
  })).describe('Sugestões inteligentes baseadas no conteúdo da reunião'),
});

export type MeetingMinutes = z.infer<typeof meetingMinutesSchema>;

export async function generateMeetingMinutes(transcript: string): Promise<MeetingMinutes> {
  const prompt = `Você é um assistente especializado em criar atas de reunião profissionais para o Ministério do Ensino Superior de Angola.

Com base na transcrição fornecida, crie uma ata de reunião estruturada e profissional em português.

Transcrição:
${transcript}

Crie uma ata completa incluindo:
- Título apropriado para a reunião
- Data da reunião
- Lista de participantes (identifique os nomes mencionados)
- Pontos da agenda discutidos
- Resumo executivo
- Principais pontos discutidos
- Itens de ação com responsáveis
- Decisões tomadas
- Próximos passos
- Sugestões inteligentes baseadas no conteúdo discutido (entre 3-7 sugestões relevantes)

Para as sugestões, considere:
- Follow-ups necessários que não foram explicitamente definidos
- Melhorias nos processos ou abordagens discutidas
- Ações complementares que podem fortalecer as decisões
- Boas práticas relevantes ao contexto
- Recursos ou ferramentas que podem apoiar os próximos passos

Seja preciso, profissional e mantenha o contexto do Ministério do Ensino Superior de Angola.`;

  try {
    const { object } = await generateObject({
      model: openai('gpt-4o'),
      prompt,
      schema: meetingMinutesSchema,
    });

    return object;
  } catch (error) {
    console.error('Erro ao gerar ata de reunião:', error);
    throw new Error('Falha ao gerar ata de reunião');
  }
}

export async function transcribeAudio(audioBlob: Blob): Promise<string> {
  // Esta função será implementada com a API de transcrição
  // Por enquanto, retorna um placeholder
  // Em produção, você usaria a API Whisper da OpenAI ou similar
  throw new Error('Transcrição de áudio ainda não implementada');
}

