'use client';

import { MeetingMinutes as MeetingMinutesType } from '@/types/meeting';
import { FileText, Calendar, Users, CheckCircle2, AlertCircle, Clock, Lightbulb, TrendingUp, BookOpen, Target, HelpCircle } from 'lucide-react';

interface MeetingMinutesProps {
  minutes: MeetingMinutesType;
}

export default function MeetingMinutes({ minutes }: MeetingMinutesProps) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-8 space-y-8">
      {/* Cabeçalho */}
      <div className="border-b-2 border-gray-200 pb-6">
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">{minutes.title}</h1>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Calendar className="w-5 h-5" />
          <span>{minutes.date}</span>
        </div>
      </div>

      {/* Participantes */}
      {minutes.participants.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Participantes</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {minutes.participants.map((participant, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
              >
                {participant}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Agenda */}
      {minutes.agenda.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Pauta da Reunião</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            {minutes.agenda.map((item, index) => (
              <li key={index} className="pl-2">{item}</li>
            ))}
          </ol>
        </section>
      )}

      {/* Resumo */}
      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Resumo Executivo</h2>
        <p className="text-gray-700 leading-relaxed">{minutes.summary}</p>
      </section>

      {/* Principais Pontos */}
      {minutes.keyPoints.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Principais Pontos Discutidos</h2>
          <ul className="space-y-2">
            {minutes.keyPoints.map((point, index) => (
              <li key={index} className="flex items-start gap-2 text-gray-700">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Decisões */}
      {minutes.decisions.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Decisões Tomadas</h2>
          <ul className="space-y-2">
            {minutes.decisions.map((decision, index) => (
              <li key={index} className="flex items-start gap-2 text-gray-700">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <span>{decision}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Itens de Ação */}
      {minutes.actionItems.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Itens de Ação</h2>
          <div className="space-y-4">
            {minutes.actionItems.map((item, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                <div className="flex items-start justify-between mb-2">
                  <p className="text-gray-900 font-medium">{item.description}</p>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      item.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : item.status === 'in-progress'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {item.status === 'completed'
                      ? 'Concluído'
                      : item.status === 'in-progress'
                      ? 'Em Progresso'
                      : 'Pendente'}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="font-medium">Responsável: {item.assignee}</span>
                  {item.dueDate && (
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>Prazo: {item.dueDate}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Próximos Passos */}
      {minutes.nextSteps.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Próximos Passos</h2>
          <ul className="space-y-2">
            {minutes.nextSteps.map((step, index) => (
              <li key={index} className="flex items-start gap-2 text-gray-700">
                <Clock className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Sugestões */}
      {minutes.suggestions && minutes.suggestions.length > 0 && (
        <section className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Lightbulb className="w-7 h-7 text-yellow-600" />
            <h2 className="text-2xl font-bold text-gray-900">Sugestões Inteligentes</h2>
          </div>
          <div className="space-y-4">
            {minutes.suggestions.map((suggestion, index) => {
              const getCategoryIcon = () => {
                switch (suggestion.category) {
                  case 'follow-up':
                    return <Clock className="w-5 h-5" />;
                  case 'improvement':
                    return <TrendingUp className="w-5 h-5" />;
                  case 'action':
                    return <Target className="w-5 h-5" />;
                  case 'best-practice':
                    return <BookOpen className="w-5 h-5" />;
                  case 'resource':
                    return <HelpCircle className="w-5 h-5" />;
                  default:
                    return <Lightbulb className="w-5 h-5" />;
                }
              };

              const getCategoryColor = () => {
                switch (suggestion.category) {
                  case 'follow-up':
                    return 'bg-blue-100 text-blue-800';
                  case 'improvement':
                    return 'bg-green-100 text-green-800';
                  case 'action':
                    return 'bg-purple-100 text-purple-800';
                  case 'best-practice':
                    return 'bg-indigo-100 text-indigo-800';
                  case 'resource':
                    return 'bg-teal-100 text-teal-800';
                  default:
                    return 'bg-gray-100 text-gray-800';
                }
              };

              const getCategoryLabel = () => {
                switch (suggestion.category) {
                  case 'follow-up':
                    return 'Follow-up';
                  case 'improvement':
                    return 'Melhoria';
                  case 'action':
                    return 'Ação';
                  case 'best-practice':
                    return 'Boas Práticas';
                  case 'resource':
                    return 'Recurso';
                  default:
                    return 'Sugestão';
                }
              };

              const getPriorityColor = () => {
                switch (suggestion.priority) {
                  case 'high':
                    return 'bg-red-500';
                  case 'medium':
                    return 'bg-yellow-500';
                  case 'low':
                    return 'bg-green-500';
                  default:
                    return 'bg-gray-500';
                }
              };

              const getPriorityLabel = () => {
                switch (suggestion.priority) {
                  case 'high':
                    return 'Alta';
                  case 'medium':
                    return 'Média';
                  case 'low':
                    return 'Baixa';
                  default:
                    return '';
                }
              };

              return (
                <div
                  key={index}
                  className="bg-white rounded-lg p-5 border border-yellow-200 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 flex-1">
                      <div className={`p-2 rounded-lg ${getCategoryColor()}`}>
                        {getCategoryIcon()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold text-gray-900">{suggestion.title}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor()}`}>
                            {getCategoryLabel()}
                          </span>
                        </div>
                        {suggestion.relatedTopic && (
                          <p className="text-sm text-gray-500">Relacionado a: {suggestion.relatedTopic}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <div className={`w-3 h-3 rounded-full ${getPriorityColor()}`} />
                        <span className="text-xs font-medium text-gray-600">{getPriorityLabel()}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-700 leading-relaxed pl-14">{suggestion.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Rodapé */}
      <div className="border-t-2 border-gray-200 pt-6 text-center text-sm text-gray-500">
        <p>Ministério do Ensino Superior de Angola</p>
        <p>Gerado automaticamente pelo Sistema de Ata de Reuniões com IA</p>
      </div>
    </div>
  );
}

