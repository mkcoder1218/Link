/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  ExternalLink, 
  Search, 
  Link as LinkIcon, 
  Tag, 
  Clock,
  Globe,
  LayoutGrid,
  List as ListIcon,
  X,
  Copy,
  Check,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SavedLink {
  id: string;
  url: string;
  title: string;
  description: string;
  category: string;
  createdAt: number;
}

const CATEGORIES = ['General', 'Work', 'Learning', 'Entertainment', 'Tools', 'Reading', 'Exercise'];

export default function App() {
  const [links, setLinks] = useState<SavedLink[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isAdding, setIsAdding] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form state
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCat, setNewCat] = useState('General');

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('linkvault_links');
    if (saved) {
      try {
        setLinks(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved links', e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('linkvault_links', JSON.stringify(links));
  }, [links]);

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl) return;

    const link: SavedLink = {
      id: crypto.randomUUID(),
      url: newUrl.startsWith('http') ? newUrl : `https://${newUrl}`,
      title: newTitle || newUrl,
      description: newDesc,
      category: newCat,
      createdAt: Date.now(),
    };

    setLinks([link, ...links]);
    resetForm();
    setIsAdding(false);
  };

  const resetForm = () => {
    setNewUrl('');
    setNewTitle('');
    setNewDesc('');
    setNewCat('General');
  };

  const deleteLink = (id: string) => {
    setLinks(links.filter(l => l.id !== id));
  };

  const clearAllLinks = () => {
    if (window.confirm('Are you sure you want to clear all links? This action cannot be undone.')) {
      setLinks([]);
    }
  };

  const copyToClipboard = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const filteredLinks = useMemo(() => {
    return links.filter(link => {
      const matchesSearch = 
        link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || link.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [links, searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-zinc-900 font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-zinc-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
              <LinkIcon className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">LinkVault</h1>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Personal Repository</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search your vault..." 
                className="w-full pl-10 pr-4 py-2 bg-zinc-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Link</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters & View Toggle */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar w-full sm:w-auto">
            <button 
              onClick={() => setSelectedCategory('All')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                selectedCategory === 'All' 
                ? 'bg-zinc-900 text-white shadow-md' 
                : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
              }`}
            >
              All
            </button>
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                  selectedCategory === cat 
                  ? 'bg-zinc-900 text-white shadow-md' 
                  : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {links.length > 0 && (
              <button 
                onClick={clearAllLinks}
                className="flex items-center gap-2 text-zinc-400 hover:text-red-500 text-xs font-semibold transition-colors px-2"
              >
                <RotateCcw className="w-3 h-3" />
                Clear All
              </button>
            )}
            <div className="flex items-center bg-white border border-zinc-200 rounded-lg p-1">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'}`}
              >
                <ListIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Links Display */}
        {filteredLinks.length > 0 ? (
          <div className={viewMode === 'grid' 
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
            : "flex flex-col gap-4"
          }>
            <AnimatePresence mode="popLayout">
              {filteredLinks.map((link) => (
                <motion.div
                  layout
                  key={link.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`group bg-white border border-zinc-200 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-zinc-200/50 hover:border-emerald-200 transition-all duration-300 ${
                    viewMode === 'list' ? 'flex items-center p-4 gap-4' : ''
                  }`}
                >
                  {viewMode === 'grid' && (
                    <div className="h-32 bg-zinc-50 border-b border-zinc-100 flex items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 opacity-5 pointer-events-none">
                        <Globe className="w-full h-full -rotate-12 scale-150" />
                      </div>
                      <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-zinc-100 flex items-center justify-center z-10">
                        <Globe className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => copyToClipboard(link.url, link.id)}
                          className={`p-2 bg-white/90 backdrop-blur rounded-lg shadow-sm transition-colors ${copiedId === link.id ? 'text-emerald-600 bg-emerald-50' : 'text-zinc-400 hover:bg-zinc-50'}`}
                        >
                          {copiedId === link.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={() => deleteLink(link.id)}
                          className="p-2 bg-white/90 backdrop-blur text-red-500 hover:bg-red-50 rounded-lg shadow-sm transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute top-3 left-3">
                        <span className="px-2 py-1 bg-white/90 backdrop-blur text-[10px] font-bold uppercase tracking-wider text-zinc-500 rounded-md border border-zinc-100 shadow-sm">
                          {link.category}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className={`p-5 flex-1 ${viewMode === 'list' ? 'p-0' : ''}`}>
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-zinc-900 leading-tight line-clamp-1 group-hover:text-emerald-700 transition-colors">
                        {link.title}
                      </h3>
                      {viewMode === 'list' && (
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-zinc-100 text-[10px] font-bold uppercase tracking-wider text-zinc-500 rounded border border-zinc-200">
                            {link.category}
                          </span>
                          <button 
                            onClick={() => copyToClipboard(link.url, link.id)}
                            className={`p-1.5 rounded-md transition-all ${copiedId === link.id ? 'text-emerald-600 bg-emerald-50' : 'text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50'}`}
                          >
                            {copiedId === link.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </button>
                          <button 
                            onClick={() => deleteLink(link.id)}
                            className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    
                    <p className="text-xs text-zinc-500 mb-4 line-clamp-2 min-h-[2.5rem]">
                      {link.description || 'No description provided.'}
                    </p>

                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-50">
                      <div className="flex items-center gap-2 text-[10px] text-zinc-400 font-medium">
                        <Clock className="w-3 h-3" />
                        {new Date(link.createdAt).toLocaleDateString()}
                      </div>
                      <a 
                        href={link.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                      >
                        Visit <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mb-6">
              <Search className="w-8 h-8 text-zinc-300" />
            </div>
            <h3 className="text-xl font-bold text-zinc-900 mb-2">No links found</h3>
            <p className="text-zinc-500 max-w-xs mx-auto">
              {searchQuery || selectedCategory !== 'All' 
                ? "Try adjusting your search or filters to find what you're looking for." 
                : "Your vault is empty. Start by adding a new link to your collection."}
            </p>
            {!searchQuery && selectedCategory === 'All' && (
              <button 
                onClick={() => setIsAdding(true)}
                className="mt-6 flex items-center gap-2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
              >
                <Plus className="w-5 h-5" />
                Add Your First Link
              </button>
            )}
          </div>
        )}
      </main>

      {/* Add Link Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <Plus className="text-emerald-600 w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Add to Vault</h2>
                  </div>
                  <button 
                    onClick={() => setIsAdding(false)}
                    className="p-2 hover:bg-zinc-100 rounded-full text-zinc-400 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleAddLink} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">URL</label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input 
                        required
                        type="text" 
                        placeholder="example.com" 
                        className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        value={newUrl}
                        onChange={(e) => setNewUrl(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">Title</label>
                    <div className="relative">
                      <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input 
                        type="text" 
                        placeholder="My Favorite Resource" 
                        className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">Description</label>
                    <textarea 
                      placeholder="What is this link for?" 
                      rows={3}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all resize-none"
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">Category</label>
                    <div className="grid grid-cols-3 gap-2">
                      {CATEGORIES.map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setNewCat(cat)}
                          className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                            newCat === cat 
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-100' 
                            : 'bg-white text-zinc-600 border-zinc-200 hover:border-emerald-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-200 mt-4"
                  >
                    Save to Vault
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-zinc-200 mt-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-zinc-400 text-sm">
          <div className="flex items-center gap-2">
            <LinkIcon className="w-4 h-4" />
            <span className="font-semibold text-zinc-500">LinkVault</span>
            <span className="mx-2 opacity-20">|</span>
            <span>Local Storage Active</span>
          </div>
          <p>© {new Date().getFullYear()} Personal Link Management System</p>
        </div>
      </footer>
    </div>
  );
}
