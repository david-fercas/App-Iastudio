import React from 'react';
import { RecommendationItem } from '../types';
import { Star, Check } from 'lucide-react';

interface Props {
  items: RecommendationItem[];
  topPickId: string;
}

const ComparisonTable: React.FC<Props> = ({ items, topPickId }) => {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b">
          <tr>
            <th className="px-6 py-3 font-medium">Nombre</th>
            <th className="px-6 py-3 font-medium">Valoración</th>
            <th className="px-6 py-3 font-medium">Puntos Clave</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className={`border-b last:border-0 hover:bg-gray-50 transition-colors ${item.id === topPickId ? 'bg-teal-50/50' : ''}`}>
              <td className="px-6 py-4 font-medium text-gray-900">
                <div className="flex items-center gap-2">
                  {item.name}
                  {item.id === topPickId && <span className="text-[10px] bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded font-bold">TOP</span>}
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-1 text-gray-700 font-bold">
                  {item.rating} <Star size={12} className="text-yellow-400 fill-current" />
                </div>
              </td>
              <td className="px-6 py-4 text-gray-500">
                 <div className="flex flex-col gap-1">
                   {item.pros.slice(0, 2).map((p, i) => (
                     <div key={i} className="flex items-center gap-1">
                       <Check size={10} className="text-green-500" /> {p}
                     </div>
                   ))}
                 </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ComparisonTable;