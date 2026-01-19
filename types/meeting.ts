export interface MeetingSession {
  id: string;
  title: string;
  startTime: Date;
  endTime?: Date;
  status: 'idle' | 'recording' | 'processing' | 'completed';
  transcript?: string;
  minutes?: MeetingMinutes;
}

export interface MeetingMinutes {
  title: string;
  date: string;
  participants: string[];
  agenda: string[];
  summary: string;
  keyPoints: string[];
  actionItems: ActionItem[];
  decisions: string[];
  nextSteps: string[];
  suggestions: Suggestion[];
}

export interface Suggestion {
  category: 'follow-up' | 'improvement' | 'action' | 'best-practice' | 'resource';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  relatedTopic: string;
}

export interface ActionItem {
  description: string;
  assignee: string;
  dueDate: string;
  status: 'pending' | 'in-progress' | 'completed';
}

export interface AudioChunk {
  data: Blob;
  timestamp: number;
}

export interface VideoFrame {
  data: Blob;
  timestamp: number;
}

