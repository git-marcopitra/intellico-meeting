import { NextRequest, NextResponse } from 'next/server';
import { generateMeetingMinutes } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const { transcript } = await request.json();

    if (!transcript || typeof transcript !== 'string') {
      return NextResponse.json(
        { error: 'Transcrição não fornecida' },
        { status: 400 }
      );
    }

    const minutes = await generateMeetingMinutes(transcript);

    return NextResponse.json({ minutes });
  } catch (error) {
    console.error('Erro ao gerar ata:', error);
    return NextResponse.json(
      { error: 'Erro ao gerar ata de reunião' },
      { status: 500 }
    );
  }
}

