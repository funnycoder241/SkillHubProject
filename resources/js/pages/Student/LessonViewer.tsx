import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { 
    Play, 
    CheckSquare, 
    Square, 
    ChevronLeft, 
    BookOpen, 
    ChevronRight,
    Award,
    MessageSquare,
    HelpCircle,
    Send,
    CheckCircle2
} from 'lucide-react';

interface Lesson {
    id: number;
    title: string;
    module_title: string;
    description: string;
    content: string;
    video_url: string | null;
    duration: number;
    sort_order: number;
}

interface Course {
    id: number;
    title: string;
    slug: string;
    lessons: Lesson[];
}

export const LessonViewer: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const [course, setCourse] = useState<Course | null>(null);
    const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
    const [completedLessons, setCompletedLessons] = useState<number[]>([]);
    const [progressPercent, setProgressPercent] = useState(0);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState(false);
    const [showCertSuccess, setShowCertSuccess] = useState(false);
    const [activeTab, setActiveTab] = useState<'notes' | 'quizzes' | 'discussions'>('notes');

    // Quizzes State
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [pastAttempts, setPastAttempts] = useState<any[]>([]);
    const [selectedQuiz, setSelectedQuiz] = useState<any | null>(null);
    const [answers, setAnswers] = useState<{ [questionId: number]: number }>({});
    const [submittingQuiz, setSubmittingQuiz] = useState(false);
    const [quizResult, setQuizResult] = useState<any | null>(null);
    const [quizzesLoading, setQuizzesLoading] = useState(false);

    // Discussions State
    const [comments, setComments] = useState<any[]>([]);
    const [newCommentText, setNewCommentText] = useState('');
    const [replyTexts, setReplyTexts] = useState<{ [commentId: number]: string }>({});
    const [activeReplyId, setActiveReplyId] = useState<number | null>(null);
    const [commentsLoading, setCommentsLoading] = useState(false);

    const fetchCurriculum = async () => {
        try {
            // First fetch the course data (includes lessons)
            const courseRes = await api.get(`/api/courses/${slug}`);
            setCourse(courseRes.data.course);
            setProgressPercent(courseRes.data.progress_percent);

            // Fetch the completed lessons list from student dashboard data
            const dashboardRes = await api.get('/api/student/dashboard');
            const enrollment = dashboardRes.data.enrollments.find((e: any) => e.course.slug === slug);
            
            if (enrollment) {
                // Completed lessons list can be retrieved from progress relationship
                // Since progress contains completed lessons, let's extract their IDs.
                // In studentDashboard, we return enrollments which contain a progress list.
                // Let's retrieve them.
                const completedIds = enrollment.progress ? enrollment.progress.map((p: any) => p.lesson_id) : [];
                setCompletedLessons(completedIds);
            }

            // Set active lesson to the first lesson of the course by default if not set
            const lessons = courseRes.data.course.lessons;
            if (lessons.length > 0 && !activeLesson) {
                setActiveLesson(lessons[0]);
            }
        } catch (err) {
            console.error('Error fetching curriculum', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchQuizzes = async () => {
        if (!course) return;
        setQuizzesLoading(true);
        try {
            const res = await api.get(`/api/courses/${course.id}/quizzes`);
            setQuizzes(res.data.quizzes || []);
            setPastAttempts(res.data.past_attempts || []);
        } catch (err) {
            console.error('Error fetching quizzes', err);
        } finally {
            setQuizzesLoading(false);
        }
    };

    const fetchComments = async () => {
        if (!activeLesson) return;
        setCommentsLoading(true);
        try {
            const res = await api.get(`/api/lessons/${activeLesson.id}/comments`);
            setComments(res.data || []);
        } catch (err) {
            console.error('Error fetching comments', err);
        } finally {
            setCommentsLoading(false);
        }
    };

    const handleSelectOption = (questionId: number, optionIndex: number) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: optionIndex
        }));
    };

    const handleSubmitQuiz = async (quizId: number) => {
        setSubmittingQuiz(true);
        try {
            const res = await api.post(`/api/quizzes/${quizId}/attempt`, { answers });
            setQuizResult(res.data);
            fetchQuizzes();
        } catch (err) {
            console.error('Error submitting quiz attempt', err);
        } finally {
            setSubmittingQuiz(false);
        }
    };

    const handlePostComment = async (parentId: number | null = null) => {
        if (!activeLesson) return;
        const text = parentId ? replyTexts[parentId] : newCommentText;
        if (!text || !text.trim()) return;

        try {
            const res = await api.post(`/api/lessons/${activeLesson.id}/comments`, {
                comment_text: text,
                parent_id: parentId
            });

            if (parentId) {
                setReplyTexts(prev => ({ ...prev, [parentId]: '' }));
                setActiveReplyId(null);
            } else {
                setNewCommentText('');
            }
            fetchComments();
        } catch (err) {
            console.error('Error posting comment', err);
        }
    };

    useEffect(() => {
        fetchCurriculum();
    }, [slug]);

    useEffect(() => {
        if (activeTab === 'quizzes' && course) {
            fetchQuizzes();
        }
    }, [activeTab, course]);

    useEffect(() => {
        if (activeTab === 'discussions' && activeLesson) {
            fetchComments();
        }
    }, [activeTab, activeLesson]);

    const handleToggleComplete = async (lessonId: number) => {
        if (toggling) return;
        setToggling(true);
        setShowCertSuccess(false);

        try {
            const res = await api.post(`/api/lessons/${lessonId}/progress`);
            const completed = res.data.completed;
            setProgressPercent(res.data.progress_percent);

            if (completed) {
                setCompletedLessons(prev => [...prev, lessonId]);
                // If 100% reached, show certificate success banner
                if (res.data.progress_percent === 100) {
                    setShowCertSuccess(true);
                }
            } else {
                setCompletedLessons(prev => prev.filter(id => id !== lessonId));
            }
        } catch (err) {
            console.error('Error toggling progress', err);
        } finally {
            setToggling(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="h-8 w-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!course || course.lessons.length === 0) {
        return (
            <div className="text-center py-16">
                <p className="text-gray-400">No lessons available for this course.</p>
                <Link to="/dashboard" className="text-indigo-400 font-semibold hover:underline mt-4 inline-block">
                    Return to Dashboard
                </Link>
            </div>
        );
    }

    // Group lessons by module
    const modules = course.lessons.reduce((acc: { [key: string]: Lesson[] }, lesson) => {
        if (!acc[lesson.module_title]) {
            acc[lesson.module_title] = [];
        }
        acc[lesson.module_title].push(lesson);
        return acc;
    }, {});

    // Find next lesson
    const currentIdx = course.lessons.findIndex(l => l.id === activeLesson?.id);
    const nextLesson = currentIdx < course.lessons.length - 1 ? course.lessons[currentIdx + 1] : null;

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-8rem)] -m-6 md:-m-8 overflow-hidden bg-[#070b13]">
            {/* Left Sidebar: Curriculum list */}
            <aside className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-gray-800 bg-[#0a0e1a]/90 flex flex-col h-1/3 lg:h-full overflow-y-auto">
                <div className="p-5 border-b border-gray-800 flex justify-between items-center bg-gray-900/10">
                    <div>
                        <Link to={`/courses/${course.slug}`} className="flex items-center space-x-1.5 text-xs text-gray-500 hover:text-white mb-2">
                            <ChevronLeft className="h-3.5 w-3.5" />
                            <span>Course Outline</span>
                        </Link>
                        <h2 className="text-sm font-bold text-white truncate max-w-[15rem]">{course.title}</h2>
                    </div>
                </div>

                <div className="p-4 bg-indigo-950/20 border-b border-gray-800 flex justify-between items-center">
                    <span className="text-xs text-indigo-400 font-semibold">Course Progress</span>
                    <span className="text-xs text-white font-bold">{progressPercent}%</span>
                </div>

                {/* Lesson Tree */}
                <div className="flex-1 p-3 space-y-4">
                    {Object.entries(modules).map(([moduleTitle, lessons]) => (
                        <div key={moduleTitle} className="space-y-1.5">
                            <h3 className="text-xs font-bold text-gray-500 px-3 uppercase tracking-wider">{moduleTitle}</h3>
                            <div className="space-y-1">
                                {lessons.map((lesson) => {
                                    const isActive = activeLesson?.id === lesson.id;
                                    const isDone = completedLessons.includes(lesson.id);
                                    return (
                                        <button
                                            key={lesson.id}
                                            onClick={() => setActiveLesson(lesson)}
                                            className={`flex items-center justify-between w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all duration-300 ${
                                                isActive 
                                                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                                                    : 'text-gray-400 hover:bg-gray-850 hover:text-gray-200'
                                            }`}
                                        >
                                            <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                                                <Play className={`h-3 w-3 flex-shrink-0 ${isActive ? 'text-indigo-400 fill-current' : 'text-gray-600'}`} />
                                                <span className="truncate">{lesson.title}</span>
                                            </div>
                                            <span 
                                                onClick={(e) => { e.stopPropagation(); handleToggleComplete(lesson.id); }}
                                                className="hover:text-indigo-400 transition-colors p-1"
                                            >
                                                {isDone ? (
                                                    <CheckSquare className="h-4 w-4 text-indigo-500 fill-current" />
                                                ) : (
                                                    <Square className="h-4 w-4 text-gray-600" />
                                                )}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </aside>

            {/* Right Main Viewer */}
            <main className="flex-1 flex flex-col h-2/3 lg:h-full overflow-y-auto p-6 md:p-8 space-y-6">
                {showCertSuccess && (
                    <div className="bg-indigo-600/15 border border-indigo-500/30 p-5 rounded-2xl flex items-center justify-between shadow-xl shadow-indigo-500/5 animate-scale-in">
                        <div className="flex items-center space-x-4">
                            <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl">
                                <Award className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-white text-sm">Congratulations! Course Completed!</h3>
                                <p className="text-xs text-gray-400 mt-1">You earned a Completion Certificate. Access it from your main dashboard.</p>
                            </div>
                        </div>
                        <Link 
                            to="/dashboard" 
                            className="bg-indigo-600 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-lg hover:opacity-90 transition-opacity"
                        >
                            Claim Certificate
                        </Link>
                    </div>
                )}

                {activeLesson ? (
                    <div className="space-y-6">
                        {/* Video Player Box */}
                        {activeLesson.video_url ? (
                            <div className="relative aspect-video w-full max-w-4xl bg-black rounded-3xl overflow-hidden border border-gray-800 shadow-2xl">
                                <video 
                                    src={activeLesson.video_url} 
                                    controls 
                                    className="w-full h-full object-contain"
                                    poster="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80"
                                />
                            </div>
                        ) : (
                            <div className="aspect-video w-full max-w-4xl bg-gray-900 border border-gray-800 rounded-3xl flex items-center justify-center text-center p-8">
                                <div className="space-y-2">
                                    <BookOpen className="h-12 w-12 text-gray-600 mx-auto" />
                                    <h3 className="font-bold text-white text-sm">Text-Only Lesson</h3>
                                    <p className="text-xs text-gray-500">Read the curriculum notes below to complete this lesson.</p>
                                </div>
                            </div>
                        )}

                        {/* Title Row */}
                        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 max-w-4xl pt-4 border-t border-gray-900">
                            <div>
                                <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{activeLesson.module_title}</span>
                                <h1 className="text-2xl font-extrabold text-white mt-1">{activeLesson.title}</h1>
                                <span className="text-xs text-gray-500 block mt-1">{activeLesson.duration} minutes length</span>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => handleToggleComplete(activeLesson.id)}
                                    disabled={toggling}
                                    className={`flex items-center space-x-2 px-5 py-3 rounded-xl border text-xs font-semibold transition-all duration-300 ${
                                        completedLessons.includes(activeLesson.id)
                                            ? 'bg-indigo-950/20 border-indigo-500 text-indigo-400 hover:bg-indigo-950/30'
                                            : 'bg-indigo-650 hover:bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                                    }`}
                                >
                                    {completedLessons.includes(activeLesson.id) ? (
                                        <>
                                            <CheckSquare className="h-4 w-4" />
                                            <span>Lesson Completed</span>
                                        </>
                                    ) : (
                                        <>
                                            <Square className="h-4 w-4" />
                                            <span>Mark as Complete</span>
                                        </>
                                    )}
                                </button>

                                {nextLesson && (
                                    <button
                                        onClick={() => setActiveLesson(nextLesson)}
                                        className="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-xs font-semibold px-5 py-3 rounded-xl transition-all"
                                    >
                                        <span>Next Lesson</span>
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Tab Bar */}
                        <div className="flex border-b border-gray-900 max-w-4xl pt-4">
                            <button
                                onClick={() => setActiveTab('notes')}
                                className={`px-4 py-2 text-xs font-bold border-b-2 transition-all mr-4 pb-3 ${
                                    activeTab === 'notes'
                                        ? 'border-indigo-500 text-indigo-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-300'
                                }`}
                            >
                                <span className="flex items-center space-x-1.5">
                                    <BookOpen className="h-3.5 w-3.5" />
                                    <span>Notes</span>
                                </span>
                            </button>
                            <button
                                onClick={() => { setActiveTab('quizzes'); setSelectedQuiz(null); setQuizResult(null); setAnswers({}); }}
                                className={`px-4 py-2 text-xs font-bold border-b-2 transition-all mr-4 pb-3 ${
                                    activeTab === 'quizzes'
                                        ? 'border-indigo-500 text-indigo-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-300'
                                }`}
                            >
                                <span className="flex items-center space-x-1.5">
                                    <HelpCircle className="h-3.5 w-3.5" />
                                    <span>Quizzes ({quizzes.length})</span>
                                </span>
                            </button>
                            <button
                                onClick={() => { setActiveTab('discussions'); }}
                                className={`px-4 py-2 text-xs font-bold border-b-2 transition-all pb-3 ${
                                    activeTab === 'discussions'
                                        ? 'border-indigo-500 text-indigo-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-300'
                                }`}
                            >
                                <span className="flex items-center space-x-1.5">
                                    <MessageSquare className="h-3.5 w-3.5" />
                                    <span>Discussions ({comments.length})</span>
                                </span>
                            </button>
                        </div>

                        {/* Notes Tab Content */}
                        {activeTab === 'notes' && (
                            <div className="prose prose-invert max-w-4xl bg-[#0a0e1a]/40 border border-gray-900 p-6 rounded-2xl space-y-4">
                                <h2 className="text-md font-bold text-white">Lesson Notes</h2>
                                <div className="text-sm text-gray-300 leading-relaxed font-light whitespace-pre-wrap">
                                    {activeLesson.content || 'No detailed study notes provided for this lesson.'}
                                </div>
                            </div>
                        )}

                        {/* Quizzes Tab Content */}
                        {activeTab === 'quizzes' && (
                            <div className="max-w-4xl space-y-6">
                                {quizzesLoading ? (
                                    <div className="text-center py-12">
                                        <div className="h-6 w-6 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
                                    </div>
                                ) : selectedQuiz ? (
                                    /* Active Quiz Attempt Panel */
                                    quizResult ? (
                                        <div className="space-y-6">
                                            <div className={`p-6 rounded-2xl border text-center ${quizResult.passed ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                                                <Award className="h-10 w-10 mx-auto mb-2 text-indigo-400" />
                                                <h3 className="text-lg font-bold">{quizResult.passed ? 'Passed!' : 'Try Again'}</h3>
                                                <p className="text-2xl font-black mt-2">{quizResult.score}%</p>
                                                <p className="text-xs text-gray-400 mt-1">You answered {quizResult.correct_count} of {quizResult.total_questions} questions correctly.</p>
                                                <button 
                                                    onClick={() => { setQuizResult(null); setAnswers({}); }}
                                                    className="mt-4 bg-gray-800 border border-gray-700 hover:bg-gray-700 text-xs font-semibold px-4 py-2 rounded-xl text-white transition-all"
                                                >
                                                    Retake Quiz
                                                </button>
                                            </div>
                                            <div className="space-y-4">
                                                {quizResult.evaluations.map((ev: any, idx: number) => (
                                                    <div key={idx} className="bg-gray-900/40 border border-gray-900 p-5 rounded-2xl space-y-3">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Question {idx + 1}</span>
                                                        <p className="text-sm font-bold text-white leading-relaxed">{ev.question_text}</p>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                                                            {ev.options.map((opt: string, oIdx: number) => {
                                                                let optStyle = 'bg-[#0a0e1a]/80 border-gray-850 text-gray-500';
                                                                if (oIdx === ev.correct_index) {
                                                                    optStyle = 'bg-green-500/10 border-green-500/30 text-green-450 font-semibold';
                                                                } else if (oIdx === ev.submitted_index && !ev.is_correct) {
                                                                    optStyle = 'bg-red-500/10 border-red-500/30 text-red-450 font-semibold';
                                                                }
                                                                return (
                                                                    <div key={oIdx} className={`px-4 py-3 rounded-xl border text-xs leading-relaxed ${optStyle}`}>
                                                                        {opt}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-6 bg-[#0a0e1a]/40 border border-gray-900 p-6 rounded-2xl">
                                            <div className="flex justify-between items-center border-b border-gray-900 pb-4">
                                                <div>
                                                    <h3 className="text-md font-bold text-white">{selectedQuiz.title}</h3>
                                                    <p className="text-xs text-gray-400 mt-1">{selectedQuiz.description}</p>
                                                </div>
                                                <button 
                                                    onClick={() => setSelectedQuiz(null)}
                                                    className="text-xs text-gray-500 hover:text-white"
                                                >
                                                    Back to List
                                                </button>
                                            </div>
                                            <div className="space-y-6">
                                                {selectedQuiz.questions?.map((q: any, idx: number) => (
                                                    <div key={q.id} className="bg-gray-950/20 border border-gray-900/60 p-5 rounded-2xl space-y-3">
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Question {idx + 1}</span>
                                                        <p className="text-sm font-bold text-white leading-relaxed">{q.question_text}</p>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            {q.options.map((opt: string, oIdx: number) => {
                                                                const isSelected = answers[q.id] === oIdx;
                                                                return (
                                                                    <button
                                                                        key={oIdx}
                                                                        onClick={() => handleSelectOption(q.id, oIdx)}
                                                                        className={`px-4 py-3 rounded-xl border text-xs text-left leading-relaxed font-medium transition-all ${
                                                                            isSelected
                                                                                ? 'bg-indigo-650/15 border-indigo-500 text-indigo-400 shadow-md shadow-indigo-500/5'
                                                                                : 'bg-[#0d1323] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-300'
                                                                        }`}
                                                                    >
                                                                        {opt}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <button
                                                onClick={() => handleSubmitQuiz(selectedQuiz.id)}
                                                disabled={submittingQuiz || Object.keys(answers).length < (selectedQuiz.questions?.length || 0)}
                                                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-xs py-3.5 rounded-xl shadow-lg hover:opacity-95 disabled:opacity-50 transition-opacity"
                                            >
                                                {submittingQuiz ? 'Submitting answers...' : 'Submit Answers'}
                                            </button>
                                        </div>
                                    )
                                ) : quizzes.length === 0 ? (
                                    <div className="bg-[#0a0e1a]/40 border border-gray-900 p-12 text-center rounded-2xl">
                                        <HelpCircle className="h-8 w-8 text-gray-600 mx-auto mb-3" />
                                        <p className="text-xs text-gray-400">No quizzes are linked to this course outline yet.</p>
                                    </div>
                                ) : (
                                    /* Quizzes List View */
                                    <div className="space-y-4">
                                        {quizzes.map((quiz) => {
                                            const attempts = pastAttempts.filter(pa => pa.quiz_id === quiz.id);
                                            const highestScore = attempts.length > 0 ? Math.max(...attempts.map(a => a.score)) : null;
                                            const hasPassed = attempts.some(a => a.passed);

                                            return (
                                                <div key={quiz.id} className="bg-[#0a0e1a]/40 border border-gray-900 p-5 rounded-2xl flex justify-between items-center hover:border-gray-800 transition-all">
                                                    <div>
                                                        <h4 className="text-sm font-bold text-white">{quiz.title}</h4>
                                                        <p className="text-xs text-gray-500 mt-1 font-light leading-relaxed">{quiz.description || 'Test your knowledge on course concepts.'}</p>
                                                        <div className="flex items-center space-x-3 mt-2.5">
                                                            <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-950/20 px-2 py-0.5 rounded border border-indigo-900/10">Passing Score: {quiz.passing_score}%</span>
                                                            {highestScore !== null && (
                                                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${hasPassed ? 'bg-green-950/20 border-green-900/10 text-green-400' : 'bg-red-950/20 border-red-900/10 text-red-400'}`}>
                                                                    Highest Score: {highestScore}% ({hasPassed ? 'Passed' : 'Failed'})
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => { setSelectedQuiz(quiz); setQuizResult(null); setAnswers({}); }}
                                                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors"
                                                    >
                                                        {attempts.length > 0 ? 'Retake Quiz' : 'Take Quiz'}
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Discussions Tab Content */}
                        {activeTab === 'discussions' && (
                            <div className="max-w-4xl space-y-6">
                                {/* Comment compose block */}
                                <div className="flex space-x-3 bg-gray-900/10 border border-gray-900 p-4 rounded-2xl">
                                    <textarea
                                        rows={3}
                                        value={newCommentText}
                                        onChange={(e) => setNewCommentText(e.target.value)}
                                        placeholder="Ask a question or share feedback on this lesson..."
                                        className="flex-1 bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-600 focus:border-indigo-500 focus:outline-none"
                                    />
                                    <button
                                        onClick={() => handlePostComment(null)}
                                        className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-semibold px-4 rounded-xl flex items-center justify-center self-end h-10 transition-colors"
                                    >
                                        <Send className="h-4 w-4" />
                                    </button>
                                </div>

                                {commentsLoading ? (
                                    <div className="text-center py-12">
                                        <div className="h-6 w-6 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
                                    </div>
                                ) : comments.length === 0 ? (
                                    <div className="bg-[#0a0e1a]/40 border border-gray-900 p-12 text-center rounded-2xl">
                                        <MessageSquare className="h-8 w-8 text-gray-600 mx-auto mb-3" />
                                        <p className="text-xs text-gray-400">No discussion comments yet. Be the first to start the thread!</p>
                                    </div>
                                ) : (
                                    /* Comment List Threads */
                                    <div className="space-y-4">
                                        {comments.map((comm) => (
                                            <div key={comm.id} className="bg-gray-950/20 border border-gray-900 p-5 rounded-2xl space-y-4">
                                                <div className="flex justify-between items-center text-xs">
                                                    <div className="flex items-center space-x-2">
                                                        <img 
                                                            src={comm.user?.profile_photo_path || `https://ui-avatars.com/api/?name=${encodeURIComponent(comm.user?.name || '')}&background=4f46e5&color=fff`} 
                                                            alt={comm.user?.name}
                                                            className="h-6 w-6 rounded-full"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(comm.user?.name || '')}&background=4f46e5&color=fff`;
                                                            }}
                                                        />
                                                        <span className="font-bold text-white">{comm.user?.name}</span>
                                                        <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-950/30 px-1.5 py-0.5 rounded border border-indigo-900/15 capitalize">{comm.user?.role}</span>
                                                    </div>
                                                    <span className="text-[10px] text-gray-500">{new Date(comm.created_at).toLocaleDateString()}</span>
                                                </div>
                                                <p className="text-xs text-gray-300 leading-relaxed pl-8 whitespace-pre-wrap">{comm.comment_text}</p>
                                                
                                                {/* Nested replies */}
                                                {comm.replies && comm.replies.length > 0 && (
                                                    <div className="pl-8 space-y-3 pt-3 border-t border-gray-900/30">
                                                        {comm.replies.map((reply: any) => (
                                                            <div key={reply.id} className="bg-gray-900/10 p-3.5 rounded-xl space-y-2 border border-gray-900/35">
                                                                <div className="flex justify-between items-center text-[10px]">
                                                                    <div className="flex items-center space-x-2">
                                                                        <img 
                                                                            src={reply.user?.profile_photo_path || `https://ui-avatars.com/api/?name=${encodeURIComponent(reply.user?.name || '')}&background=4f46e5&color=fff`} 
                                                                            alt={reply.user?.name}
                                                                            className="h-5 w-5 rounded-full"
                                                                            onError={(e) => {
                                                                                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(reply.user?.name || '')}&background=4f46e5&color=fff`;
                                                                            }}
                                                                        />
                                                                        <span className="font-bold text-white">{reply.user?.name}</span>
                                                                        <span className="text-[9px] text-indigo-400 font-semibold bg-indigo-950/30 px-1 py-0.2 rounded border border-indigo-900/15 capitalize">{reply.user?.role}</span>
                                                                    </div>
                                                                    <span className="text-[9px] text-gray-500">{new Date(reply.created_at).toLocaleDateString()}</span>
                                                                </div>
                                                                <p className="text-xs text-gray-300 leading-relaxed pl-7 whitespace-pre-wrap">{reply.comment_text}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Reply toggle & form */}
                                                <div className="pl-8 pt-1">
                                                    {activeReplyId === comm.id ? (
                                                        <div className="flex space-x-2 mt-2">
                                                            <input
                                                                type="text"
                                                                value={replyTexts[comm.id] || ''}
                                                                onChange={(e) => setReplyTexts(prev => ({ ...prev, [comm.id]: e.target.value }))}
                                                                placeholder="Write a reply..."
                                                                className="flex-1 bg-[#0d1323] border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-600 focus:border-indigo-500 focus:outline-none"
                                                            />
                                                            <button
                                                                onClick={() => handlePostComment(comm.id)}
                                                                className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                                                            >
                                                                Reply
                                                            </button>
                                                            <button
                                                                onClick={() => setActiveReplyId(null)}
                                                                className="text-xs text-gray-500 hover:text-white px-2"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => { setActiveReplyId(comm.id); setReplyTexts(prev => ({ ...prev, [comm.id]: '' })); }}
                                                            className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold tracking-wide"
                                                        >
                                                            Reply to thread
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-24">
                        <Play className="h-10 w-10 text-gray-700 mx-auto mb-4" />
                        <p className="text-gray-400">Select a lesson from the left outline to start learning.</p>
                    </div>
                )}
            </main>
        </div>
    );
};
