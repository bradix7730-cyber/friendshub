import React, { useEffect, useState } from 'react';
import { 
  X, 
  Sparkles, 
  FileText, 
  CheckSquare, 
  Search, 
  Upload, 
  Copy, 
  Check, 
  Loader2, 
  RotateCcw,
  BookOpen
} from 'lucide-react';
import { callAI, errorMessage } from '../utils/aiClient';

interface AIToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'chat' | 'summarize' | 'quiz' | 'search' | 'document';
}

export const AIToolsModal: React.FC<AIToolsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'summarize',
}) => {
  const [activeTab, setActiveTab] = useState<'summarize' | 'quiz' | 'search' | 'document'>(
    initialTab === 'chat' ? 'summarize' : initialTab
  );

  // Summarizer state
  const [summarizeText, setSummarizeText] = useState('');
  const [summaryResult, setSummaryResult] = useState('');
  const [summarizeLoading, setSummarizeLoading] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Quiz Generator state
  const [quizTopic, setQuizTopic] = useState('React vs React Native');
  const [quizCount, setQuizCount] = useState(3);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);

  // The modal stays mounted between openings, so pick up a new starting tab each time it opens
  useEffect(() => {
    if (isOpen && initialTab !== 'chat') setActiveTab(initialTab);
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  // Handle Summarizer
  const handleSummarize = async (sampleText?: string) => {
    const textToUse = sampleText || summarizeText;
    if (!textToUse.trim()) return;

    setSummarizeLoading(true);
    try {
      const data = await callAI<{ summary: string }>('/api/ai/summarize', { text: textToUse, title: 'Student Notes' });
      setSummaryResult(data.summary);
    } catch (err) {
      setSummaryResult(errorMessage(err));
    } finally {
      setSummarizeLoading(false);
    }
  };

  // Handle Quiz Generation
  const handleGenerateQuiz = async () => {
    if (!quizTopic.trim()) return;
    setQuizLoading(true);
    setQuizSubmitted(false);
    setQuizError(null);
    setSelectedAnswers({});

    try {
      const data = await callAI<{ quiz: any[] }>('/api/ai/quiz', { topic: quizTopic, count: quizCount });
      setQuizQuestions(data.quiz);
    } catch (err) {
      setQuizQuestions([]);
      setQuizError(errorMessage(err));
    } finally {
      setQuizLoading(false);
    }
  };

  // Handle AI Search
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearchLoading(true);

    try {
      const data = await callAI<{ answer: string }>('/api/ai/search', { query: searchQuery });
      setSearchResult(data.answer);
    } catch (err) {
      setSearchResult(errorMessage(err));
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        
        {/* Modal Top Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                friendsHub AI Tools Hub
              </h3>
              <p className="text-xs text-slate-500">
                Study tools engineered to accelerate your academic success
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 px-4 sm:px-6 bg-white overflow-x-auto gap-2 py-2">
          {[
            { id: 'summarize', label: 'Summarize Notes', icon: FileText },
            { id: 'quiz', label: 'Study Quiz Generator', icon: CheckSquare },
            { id: 'search', label: 'AI Work Search', icon: Search },
            { id: 'document', label: 'Document Helper', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-purple-100/70 text-purple-800 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-purple-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          
          {/* TAB 1: SUMMARIZER */}
          {activeTab === 'summarize' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Paste Study Notes, Articles, or Lecture Transcripts
                </label>
                <textarea
                  value={summarizeText}
                  onChange={(e) => setSummarizeText(e.target.value)}
                  placeholder="Paste any textbook excerpt, class notes, or discussion points here..."
                  rows={4}
                  className="w-full text-xs p-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                />
              </div>

              {/* Sample Notes Prompts */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400">Try sample:</span>
                <button
                  type="button"
                  onClick={() => {
                    const sample = `Calculus III: Partial derivatives evaluate rate of change of a multivariable function with respect to one variable while holding others constant. The gradient vector points in the direction of greatest rate of increase. Divergence measures source density, while curl measures rotation around an axis in a 3D vector field.`;
                    setSummarizeText(sample);
                    handleSummarize(sample);
                  }}
                  className="text-[11px] font-semibold px-2.5 py-1 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg border border-purple-200 transition-colors"
                >
                  Calculus Multivariable Notes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const sample = `Modern Web Development: React utilizes a virtual DOM for efficient updates. Hooks like useState and useEffect manage component state and side effects. Component-driven architecture allows encapsulation of UI logic, facilitating scalable codebases in enterprise software.`;
                    setSummarizeText(sample);
                    handleSummarize(sample);
                  }}
                  className="text-[11px] font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
                >
                  React Architecture
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => handleSummarize()}
                  disabled={!summarizeText.trim() || summarizeLoading}
                  className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  {summarizeLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Summarizing Notes...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Summary</span>
                    </>
                  )}
                </button>
              </div>

              {/* Output Result */}
              {summaryResult && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 relative">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                      AI Summary & Exam Key Points
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(summaryResult);
                        setCopiedSummary(true);
                        setTimeout(() => setCopiedSummary(false), 2000);
                      }}
                      className="text-xs text-purple-600 hover:text-purple-700 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSummary ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="text-xs text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                    {summaryResult}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: STUDY QUIZ GENERATOR */}
          {activeTab === 'quiz' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Quiz Subject or Topic
                  </label>
                  <input
                    type="text"
                    value={quizTopic}
                    onChange={(e) => setQuizTopic(e.target.value)}
                    placeholder="e.g. React vs React Native, Data Structures, Calculus..."
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="w-36">
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Number of Qs
                  </label>
                  <select
                    value={quizCount}
                    onChange={(e) => setQuizCount(Number(e.target.value))}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none bg-white"
                  >
                    <option value={2}>2 Questions</option>
                    <option value={3}>3 Questions</option>
                    <option value={5}>5 Questions</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleGenerateQuiz}
                  disabled={!quizTopic.trim() || quizLoading}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  {quizLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating Quiz...</span>
                    </>
                  ) : (
                    <>
                      <CheckSquare className="w-4 h-4" />
                      <span>Generate Quiz</span>
                    </>
                  )}
                </button>
              </div>

              {quizError && <p className="text-xs font-semibold text-rose-600">{quizError}</p>}

              {/* Quiz Questions */}
              {quizQuestions.length > 0 && (
                <div className="space-y-4 mt-3">
                  {quizQuestions.map((q, idx) => {
                    const chosen = selectedAnswers[idx];

                    return (
                      <div
                        key={idx}
                        className="p-4 bg-slate-50 rounded-2xl border border-slate-200"
                      >
                        <h4 className="text-xs font-bold text-slate-900 mb-2.5">
                          {idx + 1}. {q.question}
                        </h4>

                        <div className="space-y-2">
                          {q.options.map((opt: string, optIdx: number) => {
                            const isSelected = chosen === optIdx;
                            let style =
                              'bg-white border-slate-200 text-slate-700 hover:bg-slate-100';

                            if (quizSubmitted) {
                              if (optIdx === q.correctAnswerIndex) {
                                style = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                              } else if (isSelected) {
                                style = 'bg-rose-50 border-rose-500 text-rose-900 line-through';
                              }
                            } else if (isSelected) {
                              style = 'bg-purple-100 border-purple-500 text-purple-900 font-bold';
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => {
                                  if (!quizSubmitted) {
                                    setSelectedAnswers({ ...selectedAnswers, [idx]: optIdx });
                                  }
                                }}
                                className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-center justify-between ${style}`}
                              >
                                <span>{opt}</span>
                                {quizSubmitted && optIdx === q.correctAnswerIndex && (
                                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {quizSubmitted && q.explanation && (
                          <p className="mt-2.5 text-[11px] text-slate-600 bg-white p-2.5 rounded-xl border border-slate-100">
                            💡 <span className="font-semibold">Explanation:</span> {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}

                  <div className="flex items-center justify-between pt-2">
                    {!quizSubmitted ? (
                      <button
                        onClick={() => setQuizSubmitted(true)}
                        disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold disabled:opacity-40 cursor-pointer"
                      >
                        Submit & Grade Quiz
                      </button>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-800">
                          Score:{' '}
                          {
                            quizQuestions.filter(
                              (q, i) => selectedAnswers[i] === q.correctAnswerIndex
                            ).length
                          }{' '}
                          / {quizQuestions.length}
                        </span>
                        <button
                          onClick={handleGenerateQuiz}
                          className="text-xs text-purple-600 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Retry with new questions</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: WORK SEARCH */}
          {activeTab === 'search' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  AI Student Work Search
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Search past notes, formulas, exam topics, or library guides..."
                    className="w-full text-xs pl-3 pr-20 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    onClick={handleSearch}
                    disabled={!searchQuery.trim() || searchLoading}
                    className="absolute right-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg disabled:opacity-40"
                  >
                    {searchLoading ? 'Searching...' : 'Search'}
                  </button>
                </div>
              </div>

              {searchResult && (
                <div className="p-4 bg-teal-50/60 rounded-2xl border border-teal-200">
                  <h4 className="text-xs font-bold text-teal-900 mb-1 flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5" /> Direct Answer & Recommendations
                  </h4>
                  <p className="text-xs text-slate-800 leading-relaxed font-medium">
                    {searchResult}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: DOCUMENT HELPER */}
          {activeTab === 'document' && (
            <div className="space-y-4">
              <div className="p-6 border-2 border-dashed border-purple-200 rounded-3xl bg-purple-50/30 text-center">
                <Upload className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <h4 className="text-xs font-bold text-slate-800">
                  Upload a Text File for a Study Cheat Sheet
                </h4>
                <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                  Works with .txt, .md and .csv files. For PDFs or slides, copy the text in and use Summarize Notes.
                </p>
                <button
                  onClick={() => {
                    setActiveTab('summarize');
                    setSummarizeText(
                      `Calculus III: Multivariable Integration & Surface Flux.\nGauss's Divergence theorem relates the flux of a vector field through a closed surface to the divergence of the field in the volume enclosed.`
                    );
                  }}
                  className="mt-3 px-4 py-1.5 bg-purple-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-purple-700 cursor-pointer"
                >
                  Load Sample Document (Calculus Notes)
                </button>
                <label className="mt-3 ml-2 inline-block px-4 py-1.5 bg-white text-purple-700 border border-purple-200 rounded-xl text-xs font-bold shadow-xs hover:bg-purple-50 cursor-pointer">
                  Choose Text File
                  <input
                    type="file"
                    accept=".txt,.md,.csv"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setSummarizeText(await file.text());
                      setActiveTab('summarize');
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
