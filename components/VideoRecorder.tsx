'use client';

import { useRef, useState, useEffect } from 'react';
import { Video, VideoOff, Mic, MicOff, Square, Circle, Play, Loader2 } from 'lucide-react';

interface VideoRecorderProps {
  onRecordingChange: (isRecording: boolean) => void;
  onAudioChunk?: (chunk: Blob) => void;
  fullscreen?: boolean;
}

// Helper function to get supported mime type for video+audio recording
function getSupportedMimeType(): string {
  // Try video MIME types first (since we have video+audio stream)
  const types = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=h264,opus',
    'video/webm',
    'video/mp4',
    'audio/webm;codecs=opus',
    'audio/webm',
  ];
  
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      console.log('MIME type suportado:', type);
      return type;
    }
  }
  console.log('Nenhum MIME type específico suportado, usando padrão do navegador');
  return ''; // Will use browser default
}

export default function VideoRecorder({ onRecordingChange, onAudioChunk, fullscreen = false }: VideoRecorderProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  
  const [isRecording, setIsRecording] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasVideo, setHasVideo] = useState(false);
  const [hasAudio, setHasAudio] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup ao desmontar
      stopMedia();
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const stopMedia = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setHasVideo(false);
    setHasAudio(false);
    setIsPreviewing(false);
    setRecordingTime(0);
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
  };

  const startPreview = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;
      setIsPreviewing(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setHasVideo(stream.getVideoTracks().length > 0);
        setHasAudio(stream.getAudioTracks().length > 0);
      }

      console.log('Preview iniciado:', {
        videoTracks: stream.getVideoTracks().length,
        audioTracks: stream.getAudioTracks().length,
      });
    } catch (err: any) {
      console.error('Erro ao acessar mídia:', err);
      let errorMessage = 'Não foi possível acessar a câmera ou microfone.';
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = 'Permissão negada. Por favor, permita o acesso à câmera e microfone nas configurações do navegador.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage = 'Nenhuma câmera ou microfone encontrado. Verifique se os dispositivos estão conectados.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage = 'Dispositivo já está em uso por outra aplicação.';
      }
      
      setError(errorMessage);
      setIsPreviewing(false);
      setHasVideo(false);
      setHasAudio(false);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    if (!isPreviewing || !streamRef.current) {
      setError('Por favor, inicie a visualização primeiro.');
      return;
    }

    // Verificar se o stream ainda está ativo
    const tracks = streamRef.current.getTracks();
    const activeTracks = tracks.filter(track => track.readyState === 'live');
    if (activeTracks.length === 0) {
      setError('Nenhuma track de mídia ativa. Por favor, reinicie a visualização.');
      return;
    }

    try {
      // Limpar MediaRecorder anterior se existir
      if (mediaRecorderRef.current) {
        try {
          if (mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
          }
        } catch (e) {
          // Ignorar erros ao parar recorder anterior
        }
        mediaRecorderRef.current = null;
      }

      audioChunksRef.current = [];

      // Tentar criar MediaRecorder com diferentes configurações
      let mediaRecorder: MediaRecorder | null = null;
      let lastError: Error | null = null;

      // Primeira tentativa: com MIME type específico
      const mimeType = getSupportedMimeType();
      if (mimeType) {
        try {
          mediaRecorder = new MediaRecorder(streamRef.current, { mimeType });
          console.log('MediaRecorder criado com MIME type:', mimeType);
        } catch (e: any) {
          console.warn('Falha ao criar MediaRecorder com MIME type específico:', e);
          lastError = e;
        }
      }

      // Segunda tentativa: sem opções (usar padrão do navegador)
      if (!mediaRecorder) {
        try {
          mediaRecorder = new MediaRecorder(streamRef.current);
          console.log('MediaRecorder criado com configuração padrão, MIME:', mediaRecorder.mimeType);
        } catch (e: any) {
          console.error('Falha ao criar MediaRecorder com configuração padrão:', e);
          lastError = e;
        }
      }

      if (!mediaRecorder) {
        throw lastError || new Error('Não foi possível criar o gravador de mídia');
      }

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          console.log('Chunk recebido, tamanho:', event.data.size);
        }
      };

      mediaRecorder.onstop = () => {
        console.log('=== ONSTOP EVENT ===');
        console.log('Gravação parada, chunks acumulados:', audioChunksRef.current.length);
        
        // Enviar todos os chunks acumulados
        if (audioChunksRef.current.length > 0) {
          const mimeType = mediaRecorder?.mimeType || 'video/webm';
          const blob = new Blob(audioChunksRef.current, { type: mimeType });
          console.log('Blob final criado:', { tamanho: blob.size, tipo: blob.type });
          
          // IMPORTANTE: Enviar o blob ANTES de notificar que a gravação parou
          if (onAudioChunk) {
            console.log('Enviando blob para a página...');
            onAudioChunk(blob);
          }
        } else {
          console.warn('ATENÇÃO: Nenhum chunk foi gravado!');
        }
        
        // Agora sim notificar que a gravação terminou (depois de enviar o áudio)
        console.log('Notificando que a gravação terminou...');
        setIsRecording(false);
        setIsStopping(false);
        onRecordingChange(false);
        stopMedia();
      };

      mediaRecorder.onerror = (event: any) => {
        console.error('Erro no MediaRecorder:', event);
        const errorMessage = event.error?.message || 'Erro desconhecido no gravador';
        setError(`Erro ao gravar: ${errorMessage}`);
        setIsRecording(false);
        onRecordingChange(false);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };

      mediaRecorderRef.current = mediaRecorder;

      // Iniciar gravação
      mediaRecorder.start(1000); // Chunks a cada 1 segundo
      setIsRecording(true);
      onRecordingChange(true);
      setError(null);
      setRecordingTime(0);

      // Timer para mostrar tempo de gravação
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      console.log('Gravação iniciada com sucesso!', {
        state: mediaRecorder.state,
        mimeType: mediaRecorder.mimeType,
      });

    } catch (err: any) {
      console.error('Erro ao iniciar gravação:', err);
      const errorMessage = err.message || err.name || 'Erro desconhecido';
      
      let userMessage = 'Erro ao iniciar a gravação.';
      if (errorMessage.includes('InvalidStateError') || errorMessage.includes('InvalidState')) {
        userMessage = 'O gravador não está em um estado válido. Por favor, reinicie a visualização.';
      } else if (errorMessage.includes('NotSupportedError') || errorMessage.includes('NotSupported')) {
        userMessage = 'Seu navegador não suporta esta funcionalidade de gravação. Tente usar Chrome ou Firefox.';
      } else if (errorMessage.includes('NotAllowedError') || errorMessage.includes('Permission')) {
        userMessage = 'Permissão negada. Por favor, permita o acesso à câmera e microfone.';
      } else {
        userMessage = `Erro ao iniciar a gravação: ${errorMessage}`;
      }
      
      setError(userMessage);
      setIsRecording(false);
      onRecordingChange(false);
    }
  };

  const stopRecording = () => {
    console.log('=== STOP RECORDING ===');
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        setIsStopping(true);
        console.log('Chamando mediaRecorder.stop()...');
        console.log('Chunks antes de parar:', audioChunksRef.current.length);
        
        // Solicitar dados finais antes de parar
        mediaRecorderRef.current.requestData();
        
        // Apenas chamar stop() - o evento onstop vai cuidar do resto
        // (enviar o blob e chamar onRecordingChange)
        mediaRecorderRef.current.stop();
        // NÃO chamar onRecordingChange ou stopMedia aqui!
        // Será feito no evento onstop após o blob ser criado
      } catch (err) {
        console.error('Erro ao parar gravação:', err);
        setError('Erro ao parar a gravação.');
        setIsRecording(false);
        setIsStopping(false);
        onRecordingChange(false);
      }
    }
  };

  const stopPreview = () => {
    if (isRecording) {
      stopRecording();
    } else {
      stopMedia();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`w-full ${fullscreen ? 'h-full flex flex-col' : 'space-y-4'}`}>
      {/* Video Preview */}
      <div className={`relative bg-black overflow-hidden ${fullscreen ? 'flex-1 rounded-none' : 'rounded-lg aspect-video'}`}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full ${fullscreen ? 'object-contain' : 'object-cover'}`}
        />
        {!hasVideo && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-center text-white">
              <VideoOff className={`mx-auto mb-4 opacity-50 ${fullscreen ? 'w-24 h-24' : 'w-16 h-16'}`} />
              <p className={`font-medium ${fullscreen ? 'text-2xl' : 'text-lg'}`}>Câmera não disponível</p>
              <p className={`text-gray-400 mt-2 ${fullscreen ? 'text-base' : 'text-sm'}`}>Clique em "Iniciar Visualização" para começar</p>
            </div>
          </div>
        )}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-center text-white">
              <Loader2 className={`mx-auto mb-4 animate-spin opacity-50 ${fullscreen ? 'w-24 h-24' : 'w-16 h-16'}`} />
              <p className={`font-medium ${fullscreen ? 'text-2xl' : 'text-lg'}`}>Carregando...</p>
            </div>
          </div>
        )}
        {isRecording && (
          <div className={`absolute top-4 left-4 flex items-center gap-3 bg-red-600 text-white rounded-full shadow-lg ${fullscreen ? 'px-6 py-3' : 'px-4 py-2'}`}>
            <Circle className={`fill-white animate-pulse ${fullscreen ? 'w-4 h-4' : 'w-3 h-3'}`} />
            <span className={`font-semibold ${fullscreen ? 'text-base' : 'text-sm'}`}>Gravando</span>
            <span className={`font-mono ${fullscreen ? 'text-base' : 'text-sm'}`}>{formatTime(recordingTime)}</span>
          </div>
        )}
      </div>

      {/* Controls Overlay (fullscreen mode) */}
      {fullscreen ? (
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
          {/* Status Indicators */}
          <div className="flex items-center justify-center gap-6 mb-4">
            <div className="flex items-center gap-2">
              {hasVideo ? (
                <Video className="w-5 h-5 text-green-400" />
              ) : (
                <VideoOff className="w-5 h-5 text-gray-400" />
              )}
              <span className="text-sm font-medium text-white">Vídeo</span>
            </div>
            <div className="flex items-center gap-2">
              {hasAudio ? (
                <Mic className="w-5 h-5 text-green-400" />
              ) : (
                <MicOff className="w-5 h-5 text-gray-400" />
              )}
              <span className="text-sm font-medium text-white">Áudio</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-4">
            {!isPreviewing ? (
              <button
                onClick={startPreview}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors font-medium text-xl shadow-lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Carregando...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-6 h-6" />
                    <span>Iniciar Visualização</span>
                  </>
                )}
              </button>
            ) : (
              <>
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    className="flex items-center justify-center gap-2 px-8 py-4 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium text-xl shadow-lg"
                  >
                    <Circle className="w-6 h-6" />
                    <span>Iniciar Gravação</span>
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    disabled={isStopping}
                    className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-gray-900 rounded-xl hover:bg-gray-100 disabled:bg-gray-300 disabled:cursor-wait transition-colors font-medium text-xl shadow-lg"
                  >
                    {isStopping ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span>Finalizando...</span>
                      </>
                    ) : (
                      <>
                        <Square className="w-6 h-6" />
                        <span>Parar Gravação</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  onClick={stopPreview}
                  className="px-4 py-4 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-colors font-medium backdrop-blur-sm"
                  title="Parar visualização"
                >
                  <VideoOff className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 bg-red-500/90 text-white px-4 py-3 rounded-lg max-w-lg mx-auto">
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Status Indicators */}
          <div className="flex items-center justify-center gap-6 py-2">
            <div className="flex items-center gap-2">
              {hasVideo ? (
                <Video className="w-5 h-5 text-green-500" />
              ) : (
                <VideoOff className="w-5 h-5 text-gray-400" />
              )}
              <span className="text-sm font-medium text-gray-700">Vídeo</span>
            </div>
            <div className="flex items-center gap-2">
              {hasAudio ? (
                <Mic className="w-5 h-5 text-green-500" />
              ) : (
                <MicOff className="w-5 h-5 text-gray-400" />
              )}
              <span className="text-sm font-medium text-gray-700">Áudio</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-3">
            {!isPreviewing ? (
              <button
                onClick={startPreview}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors font-medium text-lg shadow-md"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Carregando...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    <span>Iniciar Visualização</span>
                  </>
                )}
              </button>
            ) : (
              <div className="flex gap-3">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-lg shadow-md"
                  >
                    <Circle className="w-5 h-5" />
                    <span>Iniciar Gravação</span>
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    disabled={isStopping}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 disabled:bg-gray-600 disabled:cursor-wait transition-colors font-medium text-lg shadow-md"
                  >
                    {isStopping ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Finalizando...</span>
                      </>
                    ) : (
                      <>
                        <Square className="w-5 h-5" />
                        <span>Parar Gravação</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  onClick={stopPreview}
                  className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  title="Parar visualização"
                >
                  <VideoOff className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border-2 border-red-200 text-red-800 px-4 py-3 rounded-lg">
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Help Text */}
          {isPreviewing && !isRecording && !error && (
            <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg">
              <p className="text-sm">
                <strong>Pronto para gravar!</strong> Clique em "Iniciar Gravação" quando estiver pronto.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
