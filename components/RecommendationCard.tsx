import React from 'react';
import { RecommendationItem } from '../types';
import { Star, ExternalLink, ThumbsUp } from 'lucide-react';

interface Props {
  item: RecommendationItem;
  isTopPick?: boolean;
}

const RecommendationCard: React.FC<Props> = ({ item, isTopPick = false }) => {
  return (
    <div className={`relative flex flex-col bg-white rounded-xl shadow-md overflow-hidden border transition-all hover:shadow-lg ${isTopPick ? 'border-teal-400 ring-2 ring-teal-100' : 'border-gray-100'}`}>
      
      {isTopPick && (
        <div className="bg-teal-500 text-white text-xs font-bold px-3 py-1 absolute top-0 right-0 rounded-bl-xl z-10 flex items-center gap-1">
          <ThumbsUp size={12} /> MEJOR OPCIÓN
        </div>
      )}

      <div className="p-5 flex flex-col h-full">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-gray-900 leading-tight line-clamp-2">{item.name}</h3>
        </div>
        
        <div className="flex items-center gap-1 mb-3">
          <div className="flex text-yellow-400">
             {[...Array(5)].map((_, i) => (
               <Star key={i} size={14} fill={i < Math.round(item.rating) ? "currentColor" : "none"} stroke="currentColor" />
             ))}
          </div>
          <span className="text-xs text-gray-500 font-medium">
            {item.rating}/5 {item.reviewCount ? `(${item.reviewCount} reseñas)` : ''}
          </span>
        </div>

        <p className="text-sm text-gray-600 mb-4 flex-grow line-clamp-3">
          {item.description}
        </p>

        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Lo bueno:</p>
          <div className="flex flex-wrap gap-1">
            {item.pros.slice(0, 3).map((pro, idx) => (
              <span key={idx} className="inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs rounded-full border border-indigo-100">
                {pro}
              </span>
            ))}
          </div>
        </div>

        {item.url && (
          <a 
            href={item.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="mt-auto w-full flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-medium py-2 rounded-lg transition-colors border border-gray-200"
          >
            Ver más <ExternalLink size={14} />
          </a>
        )}
      </div>
    </div>
  );
};

export default RecommendationCard;