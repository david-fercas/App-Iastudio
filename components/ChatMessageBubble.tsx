import React from 'react';
import { ChatMessage } from '../types';
import { User, Bot, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  message: ChatMessage;
}

const ChatMessageBubble: React.FC<Props> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-4 animate-fade-in`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
        
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser ? 'bg-indigo-600 text-white' : 'bg-teal-500 text-white'}`}>
          {isUser ? <User size={16} /> : <Bot size={16} />}
        </div>

        {/* Bubble */}
        <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm md:text-base ${
          isUser 
            ? 'bg-indigo-600 text-white rounded-br-none' 
            : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
        }`}>
          {message.isThinking ? (
            <div className="flex items-center gap-2 text-gray-500 italic">
               <Loader2 className="animate-spin" size={16} />
               <span>Analizando opciones...</span>
            </div>
          ) : (
             <div className={`prose max-w-none ${isUser ? 'prose-invert' : 'prose-sm'}`}>
                <ReactMarkdown>{message.text}</ReactMarkdown>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessageBubble;