'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import VideoRecorder from '@/components/VideoRecorder';
import MeetingMinutes from '@/components/MeetingMinutes';
import { MeetingMinutes as MeetingMinutesType } from '@/types/meeting';
import { Loader2, Download, FileText, Maximize2, Minimize2, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { format } from 'date-fns';

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState<string>('');
  const [minutes, setMinutes] = useState<MeetingMinutesType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMinutesPanel, setShowMinutesPanel] = useState(true);
  const [minutesPanelSize, setMinutesPanelSize] = useState<'small' | 'medium' | 'large'>('medium');
  const audioChunksRef = useRef<Blob[]>([]);
  const fullscreenRef = useRef<HTMLDivElement>(null);

  // Listener para ESC e mudanças de fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        exitFullscreen();
      }
      if (e.key === 'f' && e.ctrlKey) {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  const enterFullscreen = useCallback(async () => {
    if (fullscreenRef.current) {
      try {
        await fullscreenRef.current.requestFullscreen();
        setIsFullscreen(true);
      } catch (err) {
        console.error('Erro ao entrar em fullscreen:', err);
      }
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } catch (err) {
        console.error('Erro ao sair de fullscreen:', err);
      }
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  const handleRecordingChange = (recording: boolean) => {
    setIsRecording(recording);
    if (!recording) {
      processRecording();
    } else {
      audioChunksRef.current = [];
      setTranscript('');
      setMinutes(null);
      setError(null);
    }
  };

  const handleAudioChunk = (chunk: Blob) => {
    console.log('Chunk recebido na página, tamanho:', chunk.size, 'tipo:', chunk.type);
    audioChunksRef.current.push(chunk);
  };

  const processRecording = async () => {
    console.log('Processando gravação, chunks:', audioChunksRef.current.length);
    
    if (audioChunksRef.current.length === 0) {
      setError('Nenhum áudio foi gravado. Verifique se o microfone está funcionando.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Usar o tipo MIME do primeiro chunk (que veio do MediaRecorder)
      const mimeType = audioChunksRef.current[0]?.type || 'video/webm';
      const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
      console.log('Blob final criado, tamanho:', audioBlob.size, 'tipo:', audioBlob.type);
      
      const formData = new FormData();
      // Usar extensão correta baseada no MIME type
      const extension = mimeType.includes('mp4') ? 'mp4' : 'webm';
      formData.append('audio', audioBlob, `recording.${extension}`);

      const transcriptResponse = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!transcriptResponse.ok) {
        throw new Error('Erro ao transcrever áudio');
      }

      const transcriptData = await transcriptResponse.json();
      setTranscript(transcriptData.transcript);

      const minutesResponse = await fetch('/api/generate-minutes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transcript: transcriptData.transcript }),
      });

      if (!minutesResponse.ok) {
        throw new Error('Erro ao gerar ata de reunião');
      }

      const minutesData = await minutesResponse.json();
      setMinutes(minutesData.minutes);
      setShowMinutesPanel(true);
    } catch (err) {
      console.error('Erro ao processar gravação:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido ao processar gravação');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadMinutes = () => {
    if (!minutes) return;

    const content = `
ATA DE REUNIÃO
${minutes.title}

Data: ${minutes.date}

Participantes:
${minutes.participants.map(p => `- ${p}`).join('\n')}

Pauta da Reunião:
${minutes.agenda.map((item, i) => `${i + 1}. ${item}`).join('\n')}

Resumo Executivo:
${minutes.summary}

Principais Pontos Discutidos:
${minutes.keyPoints.map(p => `- ${p}`).join('\n')}

Decisões Tomadas:
${minutes.decisions.map(d => `- ${d}`).join('\n')}

Itens de Ação:
${minutes.actionItems.map((item, i) => `
${i + 1}. ${item.description}
   Responsável: ${item.assignee}
   Status: ${item.status}
   ${item.dueDate ? `Prazo: ${item.dueDate}` : ''}
`).join('\n')}

Próximos Passos:
${minutes.nextSteps.map(s => `- ${s}`).join('\n')}

${minutes.suggestions && minutes.suggestions.length > 0 ? `
Sugestões Inteligentes:
${minutes.suggestions.map((s, i) => `
${i + 1}. [${s.category.toUpperCase()}] ${s.title} (Prioridade: ${s.priority})
   ${s.description}
   ${s.relatedTopic ? `Tópico relacionado: ${s.relatedTopic}` : ''}
`).join('\n')}
` : ''}
---
Ministério do Ensino Superior de Angola
Gerado automaticamente pelo Sistema de Ata de Reuniões com IA
    `.trim();

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ata-reuniao-${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getPanelWidth = () => {
    switch (minutesPanelSize) {
      case 'small': return 'w-80';
      case 'medium': return 'w-96';
      case 'large': return 'w-[500px]';
    }
  };

  // Layout Fullscreen
  if (isFullscreen) {
    return (
      <div 
        ref={fullscreenRef}
        className="fixed inset-0 bg-black flex"
      >
        {/* Vídeo Principal */}
        <div className="flex-1 relative">
          <div className="absolute inset-0">
            <VideoRecorder
              onRecordingChange={handleRecordingChange}
              onAudioChunk={handleAudioChunk}
              fullscreen={true}
            />
          </div>

          {/* Botões de Controle (canto superior) */}
          <div className="absolute top-4 right-4 flex items-center gap-2 z-50">
            {minutes && !showMinutesPanel && (
              <button
                onClick={() => setShowMinutesPanel(true)}
                className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white rounded-lg transition-colors"
                title="Mostrar Ata"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={exitFullscreen}
              className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white rounded-lg transition-colors"
              title="Sair do Fullscreen (ESC)"
            >
              <Minimize2 className="w-5 h-5" />
            </button>
          </div>

          {/* Status de Processamento (fullscreen) */}
          {isProcessing && (
            <div className="absolute bottom-4 left-4 p-4 bg-blue-600/90 backdrop-blur-sm text-white rounded-lg">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin" />
                <div>
                  <p className="font-medium">Processando gravação...</p>
                  <p className="text-sm opacity-80">Transcrevendo áudio e gerando ata</p>
                </div>
              </div>
            </div>
          )}

          {/* Erro (fullscreen) */}
          {error && (
            <div className="absolute bottom-4 left-4 p-4 bg-red-600/90 backdrop-blur-sm text-white rounded-lg max-w-md">
              <p className="text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Painel Flutuante da Ata (lado direito) */}
        {showMinutesPanel && (minutes || transcript) && (
          <div 
            className={`${getPanelWidth()} h-full bg-white/95 backdrop-blur-md shadow-2xl flex flex-col transition-all duration-300`}
          >
            {/* Header do Painel */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Ata de Reunião</h3>
              </div>
              <div className="flex items-center gap-1">
                {/* Botões de tamanho */}
                <button
                  onClick={() => setMinutesPanelSize('small')}
                  className={`px-2 py-1 text-xs rounded ${minutesPanelSize === 'small' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  P
                </button>
                <button
                  onClick={() => setMinutesPanelSize('medium')}
                  className={`px-2 py-1 text-xs rounded ${minutesPanelSize === 'medium' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  M
                </button>
                <button
                  onClick={() => setMinutesPanelSize('large')}
                  className={`px-2 py-1 text-xs rounded ${minutesPanelSize === 'large' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  G
                </button>
                <div className="w-px h-4 bg-gray-300 mx-1" />
                {minutes && (
                  <button
                    onClick={downloadMinutes}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setShowMinutesPanel(false)}
                  className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors"
                  title="Fechar painel"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Conteúdo do Painel */}
            <div className="flex-1 overflow-y-auto p-4">
              {minutes ? (
                <div className="text-sm">
                  <MeetingMinutes minutes={minutes} />
                </div>
              ) : transcript ? (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Transcrição</h4>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{transcript}</p>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Layout Normal
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <div ref={fullscreenRef} className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Cabeçalho */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <FileText className="w-10 h-10 text-blue-400" />
            </div>
            <h1 className="text-4xl font-bold text-white">
              Bot de Reuniões com IA
            </h1>
          </div>
          <p className="text-lg text-blue-200">
            Sistema Inteligente de Ata de Reuniões
          </p>
          <p className="text-sm text-blue-300/70 mt-2">
            Ministério do Ensino Superior de Angola • HP Presence
          </p>
        </header>

        {/* Área Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Painel de Gravação */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-white">
                Gravação da Reunião
              </h2>
              <button
                onClick={enterFullscreen}
                className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                title="Modo Fullscreen (Ctrl+F)"
              >
                <Maximize2 className="w-5 h-5" />
              </button>
            </div>
            
            <VideoRecorder
              onRecordingChange={handleRecordingChange}
              onAudioChunk={handleAudioChunk}
            />

            {/* Status de Processamento */}
            {isProcessing && (
              <div className="mt-6 p-4 bg-blue-500/20 border border-blue-400/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                  <div>
                    <p className="font-medium text-blue-100">
                      Processando gravação...
                    </p>
                    <p className="text-sm text-blue-200/70">
                      Transcrevendo áudio e gerando ata de reunião
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Transcrição */}
            {transcript && !isProcessing && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-white mb-3">
                  Transcrição
                </h3>
                <div className="bg-black/20 border border-white/10 rounded-lg p-4 max-h-64 overflow-y-auto">
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">
                    {transcript}
                  </p>
                </div>
              </div>
            )}

            {/* Erro */}
            {error && (
              <div className="mt-6 p-4 bg-red-500/20 border border-red-400/30 rounded-lg">
                <p className="text-sm text-red-200">{error}</p>
              </div>
            )}
          </div>

          {/* Painel de Ata */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-white">
                Ata de Reunião
              </h2>
              {minutes && (
                <button
                  onClick={downloadMinutes}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              )}
            </div>

            {minutes ? (
              <div className="max-h-[calc(100vh-300px)] overflow-y-auto bg-white rounded-xl">
                <MeetingMinutes minutes={minutes} />
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 border-2 border-dashed border-white/20 rounded-lg">
                <div className="text-center text-blue-200/60">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Ata de reunião aparecerá aqui</p>
                  <p className="text-sm mt-2">
                    Inicie uma gravação para gerar a ata automaticamente
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dica de Atalho */}
        <div className="mt-8 text-center">
          <p className="text-sm text-blue-300/50">
            Pressione <kbd className="px-2 py-1 bg-white/10 rounded text-xs">Ctrl+F</kbd> para modo fullscreen
          </p>
        </div>
      </div>
    </div>
  );
}
