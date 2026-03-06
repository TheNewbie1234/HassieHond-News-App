import React from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Newspaper, ChevronRight } from 'lucide-react';

interface NewsCardProps {
  headline: string;
  url: string;
  summary: string;
  keyPoints: string[];
  source: string;
  category: string;
  index: number;
}

export const NewsCard: React.FC<NewsCardProps> = ({ headline, url, summary, keyPoints, source, category, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">
              <Newspaper size={12} />
              <span>{source}</span>
            </div>
            <div className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
              {category}
            </div>
          </div>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-indigo-600 transition-colors"
            title="Read full article"
          >
            <ExternalLink size={18} />
          </a>
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-3 leading-tight">
          <a href={url} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-700 transition-colors">
            {headline}
          </a>
        </h3>

        <p className="text-gray-600 text-sm mb-4 leading-relaxed">
          {summary}
        </p>

        <div className="bg-gray-50 rounded-xl p-4">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1">
            <ChevronRight size={12} className="text-indigo-500" />
            Key Points
          </h4>
          <ul className="space-y-2">
            {keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      
      {/* Hidden Easter Egg 1 */}
      <div className="hidden" data-id="HassieHond"></div>
    </motion.div>
  );
}
