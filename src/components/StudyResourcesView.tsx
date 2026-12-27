import React, { useEffect, useState } from 'react';
import { 
  BookOpen, 
  Download, 
  Sparkles, 
  Eye, 
  Check, 
  Search, 
  X,
  Loader2
} from 'lucide-react';
import { StudyResource } from '../types';
import { callAI, errorMessage } from '../utils/aiClient';

interface StudyResourcesViewProps {
  resources: StudyResource[];
  // Set when a resource is picked from elsewhere (e.g. the right sidebar) so its preview opens here
  initialPreview?: StudyResource | null;
  onPreviewConsumed?: () => void;
}

export const StudyResourcesView: React.FC<StudyResourcesViewProps> = ({
  resources,
  initialPreview,
  onPreviewConsumed,
}) => {
  const [selectedResource, setSelectedResource] = useState<StudyResource | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    if (initialPreview) {
      setSelectedResource(initialPreview);
      setAiSummary(null);
      onPreviewConsumed?.();
    }
  }, [initialPreview]);

  const filtered = resources.filter((r) =>
    r.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
    r.category.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const handleSummarize = async (res: StudyResource) => {
    setLoadingSummary(true);
    try {
      const data = await callAI<{ summary: string }>('/api/ai/summarize', {
        text: res.previewContent || res.title,
        title: res.title,
      });
      setAiSummary(data.summary);
    } catch (err) {
      setAiSummary(errorMessage(err));
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleDownload = (res: StudyResource) => {
    setDownloadFeedback(`Downloaded ${res.title}`);
    setTimeout(() => setDownloadFeedback(null), 2500);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 mb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">Study Resources Library</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified study guides, lecture notes, formula sheets, and past exam reviews
          </p>
        </div>

        {/* Filter Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter resources..."
            className="text-xs pl-8 pr-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {downloadFeedback && (
        <div className="my-3 p-2 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2 border border-emerald-200 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{downloadFeedback}</span>
        </div>
      )}

      {/* Grid of Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
        {filtered.map((res) => (
          <div
            key={res.id}
            className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-200 bg-white hover:shadow-xs transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                  {res.type}
                </span>
                <span className="text-[10px] text-slate-400">{res.uploadedAgo}</span>
              </div>

              <h4 className="text-sm font-bold text-slate-900 hover:text-emerald-700 cursor-pointer">
                {res.title}
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Author: {res.author}</p>
              <p className="text-[10px] text-slate-400 mt-1">
                {res.fileSize} • {res.downloads.toLocaleString()} downloads
              </p>
            </div>

            <div className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-100">
              <button
                onClick={() => {
                  setSelectedResource(res);
                  setAiSummary(null);
                }}
                className="flex-1 py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                <span>Preview</span>
              </button>

              <button
                onClick={() => handleDownload(res)}
                className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Get</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preview & AI Summarize Modal */}
      {selectedResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 w-full max-w-2xl max-h-[85vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {selectedResource.title}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedResource.category} • {selectedResource.uploadedAgo}
                </p>
              </div>
              <button
                onClick={() => setSelectedResource(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {selectedResource.previewContent || 'Preview excerpt unavailable.'}
                </p>
              </div>

              {/* AI Summarizer Button */}
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-2xl border border-purple-100">
                <div>
                  <h5 className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    AI 1-Click Study Summary
                  </h5>
                  <p className="text-[11px] text-purple-700">
                    Extract exam key takeaways and study flashcards instantly.
                  </p>
                </div>

                <button
                  onClick={() => handleSummarize(selectedResource)}
                  disabled={loadingSummary}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  {loadingSummary ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Summarize</span>
                </button>
              </div>

              {aiSummary && (
                <div className="p-4 bg-slate-900 text-purple-100 rounded-2xl text-xs whitespace-pre-line leading-relaxed border border-purple-800">
                  <div className="font-bold text-pink-300 text-xs mb-2">
                    ✨ AI Key Takeaways
                  </div>
                  {aiSummary}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setSelectedResource(null)}
                className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleDownload(selectedResource);
                  setSelectedResource(null);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download File ({selectedResource.fileSize})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
