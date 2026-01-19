import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'Arquivo de áudio não fornecido' },
        { status: 400 }
      );
    }

    // Converter File para formato que a API OpenAI aceita
    const arrayBuffer = await audioFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Criar um File-like object para a API
    // A API da OpenAI aceita File, Blob ou um objeto com name, stream, etc.
    const file = new File([buffer], audioFile.name, { type: audioFile.type });

    // Transcrever usando Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: file as any, // OpenAI SDK aceita File
      model: 'whisper-1',
      language: 'pt', // Português
      response_format: 'text',
    });

    return NextResponse.json({ transcript: transcription });
  } catch (error) {
    console.error('Erro na transcrição:', error);
    return NextResponse.json(
      { error: 'Erro ao processar transcrição de áudio' },
      { status: 500 }
    );
  }
}

