import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { RefreshCw, Radio, ShieldCheck, Info } from 'lucide-react';
import { getTopNews, NewsItem } from './services/newsService';
import { NewsCard } from './components/NewsCard';

const CATEGORIES = ['All', 'World News', 'Technology', 'Sports', 'Entertainment', 'Business', 'Science', 'Health'];

function App() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const fetchNews = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTopNews(force);
      setNews(data.news);
      setLastUpdated(data.timestamp);
    } catch (err) {
      setError('Failed to load news. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    
    // Auto-refresh check every minute
    const interval = setInterval(() => {
      fetchNews(false); // This will only fetch if cache is expired
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const filteredNews = selectedCategory === 'All' 
    ? news 
    : news.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
              H
            </div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">
              HassieHond News
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-gray-400 hidden sm:block">
                Updated: {formatTime(lastUpdated)}
              </span>
            )}
            <button
              onClick={() => fetchNews(true)}
              disabled={loading}
              className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all disabled:opacity-50"
              title="Refresh News"
            >
              <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
        
        {/* Category Filter */}
        <div className="max-w-3xl mx-auto px-4 py-2 overflow-x-auto no-scrollbar">
          <div className="flex gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        
        {/* Intro / Status */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-indigo-900 text-white rounded-2xl p-6 shadow-lg relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="relative z-10">
            <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
              <Radio size={20} className="text-indigo-300" />
              Live Feed
            </h2>
            <p className="text-indigo-200 text-sm max-w-md">
              Scanning global sources for top stories. Updates automatically 3 times daily.
            </p>
          </div>
        </motion.div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 flex items-center gap-3 border border-red-100">
            <Info size={20} />
            <p>{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && !news.length && (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-6"></div>
                <div className="h-20 bg-gray-100 rounded-xl"></div>
              </div>
            ))}
          </div>
        )}

        {/* News List */}
        <div className="space-y-6">
          {filteredNews.map((item, index) => (
            <NewsCard
              key={index}
              headline={item.headline}
              url={item.url}
              summary={item.summary}
              keyPoints={item.keyPoints}
              source={item.source}
              category={item.category}
              index={index}
            />
          ))}
        </div>

        {/* Empty State */}
        {!loading && !error && filteredNews.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p>No news found for this category.</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-12 py-8">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 text-gray-400 mb-4">
            <ShieldCheck size={16} />
            <span className="text-xs font-medium tracking-wider uppercase">Secure & Private</span>
          </div>
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} Clive H Marais - HassieHond. All rights reserved.
          </p>
          
          {/* Hidden Easter Egg 2 */}
          <span className="hidden" data-secret="HassieHond">Woof!</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
