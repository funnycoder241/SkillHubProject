import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { 
    Save, 
    ArrowLeft, 
    Plus, 
    Edit, 
    Trash2, 
    Play, 
    FileText, 
    Check,
    Globe,
    Layers,
    ListCollapse,
    X,
    Upload,
    HelpCircle
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface Category {
    id: number;
    name: string;
}

interface Lesson {
    id: number;
    module_title: string;
    title: string;
    description: string;
    content: string;
    video_url: string;
    duration: number;
    sort_order: number;
}

const getStatusBadge = (statusVal: string) => {
    switch (statusVal) {
        case 'published':
            return (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-500/10 text-green-400 border border-green-500/20">
                    Published
                </span>
            );
        case 'pending_approval':
            return (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    Pending Approval
                </span>
            );
        case 'draft':
        default:
            return (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                    Draft
                </span>
            );
    }
};

export const CourseEditor: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const isEditMode = !!id;

    // Course state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [thumbnailPath, setThumbnailPath] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [level, setLevel] = useState('beginner');
    const [duration, setDuration] = useState(60);
    const [price, setPrice] = useState(0);
    const [status, setStatus] = useState<'draft' | 'pending_approval' | 'published'>('draft');
    
    // Core data state
    const [categories, setCategories] = useState<Category[]>([]);
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [loading, setLoading] = useState(isEditMode);
    const [saving, setSaving] = useState(false);
    const [thumbnailUploading, setThumbnailUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Quizzes State
    const [courseQuizzes, setCourseQuizzes] = useState<any[]>([]);
    const [quizFormOpen, setQuizFormOpen] = useState(false);
    const [quizTitle, setQuizTitle] = useState('');
    const [quizDescription, setQuizDescription] = useState('');
    const [quizPassingScore, setQuizPassingScore] = useState(70);
    const [quizQuestions, setQuizQuestions] = useState<Array<{
        question_text: string;
        options: string[];
        correct_option_index: number;
    }>>([]);
    const [quizSaving, setQuizSaving] = useState(false);

    // Lesson Modal/Form state
    const [lessonFormOpen, setLessonFormOpen] = useState(false);
    const [editingLessonId, setEditingLessonId] = useState<number | null>(null);
    const [lessonModuleTitle, setLessonModuleTitle] = useState('');
    const [lessonTitle, setLessonTitle] = useState('');
    const [lessonDescription, setLessonDescription] = useState('');
    const [lessonContent, setLessonContent] = useState('');
    const [lessonVideoUrl, setLessonVideoUrl] = useState('');
    const [lessonDuration, setLessonDuration] = useState(15);
    const [lessonSortOrder, setLessonSortOrder] = useState(1);
    const [lessonSaving, setLessonSaving] = useState(false);

    const fetchQuizzes = async () => {
        if (!id) return;
        try {
            const res = await api.get(`/api/courses/${id}/quizzes`);
            setCourseQuizzes(res.data.quizzes || []);
        } catch (err) {
            console.error('Error fetching course quizzes', err);
        }
    };

    const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError(null);
        setThumbnailUploading(true);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await api.post('/api/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setThumbnailPath(res.data.url);
            showToast('Thumbnail uploaded successfully.', 'success');
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to upload thumbnail.');
            showToast(err.response?.data?.message || 'Failed to upload thumbnail.', 'error');
        } finally {
            setThumbnailUploading(false);
        }
    };

    const handleAddQuestionDraft = () => {
        setQuizQuestions(prev => [
            ...prev,
            { question_text: '', options: ['', '', '', ''], correct_option_index: 0 }
        ]);
    };

    const handleRemoveQuestionDraft = (index: number) => {
        setQuizQuestions(prev => prev.filter((_, idx) => idx !== index));
    };

    const handleUpdateQuestionText = (qIndex: number, text: string) => {
        setQuizQuestions(prev => prev.map((q, idx) => idx === qIndex ? { ...q, question_text: text } : q));
    };

    const handleUpdateOptionText = (qIndex: number, oIndex: number, text: string) => {
        setQuizQuestions(prev => prev.map((q, idx) => {
            if (idx === qIndex) {
                const newOptions = [...q.options];
                newOptions[oIndex] = text;
                return { ...q, options: newOptions };
            }
            return q;
        }));
    };

    const handleUpdateCorrectOption = (qIndex: number, oIndex: number) => {
        setQuizQuestions(prev => prev.map((q, idx) => idx === qIndex ? { ...q, correct_option_index: oIndex } : q));
    };

    const handleSaveQuiz = async () => {
        if (!id) return;
        setQuizSaving(true);
        try {
            const payload = {
                course_id: parseInt(id),
                title: quizTitle,
                description: quizDescription || undefined,
                passing_score: quizPassingScore,
                questions: quizQuestions
            };
            await api.post('/api/quizzes', payload);
            showToast('Quiz created successfully!', 'success');
            setQuizFormOpen(false);
            setQuizTitle('');
            setQuizDescription('');
            setQuizPassingScore(70);
            setQuizQuestions([]);
            fetchQuizzes();
        } catch (err: any) {
            console.error(err);
            showToast(err.response?.data?.message || 'Failed to save quiz.', 'error');
        } finally {
            setQuizSaving(false);
        }
    };

    useEffect(() => {
        fetchCategories();
        if (isEditMode) {
            fetchCourse();
            fetchQuizzes();
        }
    }, [id]);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/api/courses/categories');
            setCategories(res.data);
        } catch (err) {
            console.error('Error fetching categories', err);
        }
    };

    const fetchCourse = async () => {
        try {
            const res = await api.get(`/api/courses/${id}/edit`);
            const c = res.data;
            setTitle(c.title);
            setDescription(c.description);
            setThumbnailPath(c.thumbnail_path || '');
            setCategoryId(c.category_id.toString());
            setLevel(c.level);
            setDuration(c.duration);
            setPrice(parseFloat(c.price));
            setStatus(c.status);
            setLessons(c.lessons || []);
        } catch (err) {
            console.error('Error fetching course for edit', err);
            setError('Failed to load course data.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitCourse = async (e: React.FormEvent, submitForReview = false) => {
        e.preventDefault();
        setError(null);
        setSaving(true);

        const payload = {
            title,
            description,
            thumbnail_path: thumbnailPath || undefined,
            category_id: parseInt(categoryId),
            level,
            duration,
            price,
            status: submitForReview ? 'pending_approval' : status
        };

        try {
            if (isEditMode) {
                const res = await api.put(`/api/courses/${id}`, payload);
                setStatus(res.data.course.status);
                showToast('Course details saved successfully.', 'success');
            } else {
                const res = await api.post('/api/courses', payload);
                showToast('Course details created. You can now build the curriculum and add lessons.', 'success');
                navigate(`/instructor/courses/${res.data.course.id}/edit`);
            }
        } catch (err: any) {
            console.error(err);
            if (err.response?.data?.errors) {
                const errors = err.response.data.errors;
                const errText = errors[Object.keys(errors)[0]][0];
                setError(errText);
                showToast(errText, 'error');
            } else {
                const errText = err.response?.data?.message || 'Failed to save course details.';
                setError(errText);
                showToast(errText, 'error');
            }
        } finally {
            setSaving(false);
        }
    };

    // Lesson CRUD functions
    const handleOpenLessonForm = (lesson?: Lesson) => {
        if (lesson) {
            setEditingLessonId(lesson.id);
            setLessonModuleTitle(lesson.module_title);
            setLessonTitle(lesson.title);
            setLessonDescription(lesson.description || '');
            setLessonContent(lesson.content || '');
            setLessonVideoUrl(lesson.video_url || '');
            setLessonDuration(lesson.duration);
            setLessonSortOrder(lesson.sort_order);
        } else {
            setEditingLessonId(null);
            setLessonModuleTitle('');
            setLessonTitle('');
            setLessonDescription('');
            setLessonContent('');
            setLessonVideoUrl('');
            setLessonDuration(15);
            setLessonSortOrder(lessons.length + 1);
        }
        setLessonFormOpen(true);
    };

    const handleSaveLesson = async (e: React.FormEvent) => {
        e.preventDefault();
        setLessonSaving(true);

        const payload = {
            module_title: lessonModuleTitle,
            title: lessonTitle,
            description: lessonDescription || undefined,
            content: lessonContent || undefined,
            video_url: lessonVideoUrl || undefined,
            duration: lessonDuration,
            sort_order: lessonSortOrder
        };

        try {
            if (editingLessonId) {
                const res = await api.put(`/api/lessons/${editingLessonId}`, payload);
                setLessons(prev => prev.map(l => l.id === editingLessonId ? res.data.lesson : l));
                showToast('Lesson updated successfully.', 'success');
            } else {
                const res = await api.post(`/api/courses/${id}/lessons`, payload);
                setLessons(prev => [...prev, res.data.lesson].sort((a, b) => a.sort_order - b.sort_order));
                showToast('Lesson added to curriculum.', 'success');
            }
            setLessonFormOpen(false);
        } catch (err: any) {
            console.error(err);
            showToast(err.response?.data?.message || 'Failed to save lesson.', 'error');
        } finally {
            setLessonSaving(false);
        }
    };

    const handleDeleteLesson = async (lessonId: number) => {
        if (!confirm('Are you sure you want to delete this lesson? This action cannot be undone.')) {
            return;
        }

        try {
            await api.delete(`/api/lessons/${lessonId}`);
            setLessons(prev => prev.filter(l => l.id !== lessonId));
            showToast('Lesson removed.', 'success');
        } catch (err) {
            console.error('Error deleting lesson', err);
            showToast('Failed to delete lesson.', 'error');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="h-8 w-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center space-x-4">
                <Link to="/instructor" className="p-2.5 bg-gray-800/60 text-gray-400 hover:text-white rounded-xl transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-extrabold text-white">
                            {isEditMode ? 'Edit Course Settings' : 'Create New Course'}
                        </h1>
                        {isEditMode && getStatusBadge(status)}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Configure lessons and public landing details.</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Course Metadata Form */}
                <div className="lg:col-span-2 bg-[#0a0e1a]/80 border border-gray-800 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
                    <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                        <Globe className="h-5 w-5 text-indigo-400" />
                        <span>Course Information</span>
                    </h2>
                    
                    <form onSubmit={(e) => handleSubmitCourse(e)} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Course Title</label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Mastering Advanced Tailwind CSS"
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</label>
                                <textarea
                                    required
                                    rows={4}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Write a compelling course outline..."
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Category</label>
                                <select
                                    required
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-gray-300 focus:outline-none focus:border-indigo-500"
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Difficulty Level</label>
                                <select
                                    required
                                    value={level}
                                    onChange={(e) => setLevel(e.target.value)}
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-gray-300 focus:outline-none focus:border-indigo-500"
                                >
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Duration (minutes)</label>
                                <input
                                    type="number"
                                    required
                                    min={1}
                                    value={duration}
                                    onChange={(e) => setDuration(parseInt(e.target.value))}
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tuition Price (USD)</label>
                                <input
                                    type="number"
                                    required
                                    min={0}
                                    step={0.01}
                                    value={price}
                                    onChange={(e) => setPrice(parseFloat(e.target.value))}
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Publish Status</label>
                                <select
                                    required
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as any)}
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-gray-300 focus:outline-none focus:border-indigo-500"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="pending_approval">Pending Approval</option>
                                    <option value="published">Published</option>
                                </select>
                            </div>

                            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center space-x-2">
                                        <Layers className="h-4 w-4 text-indigo-400" />
                                        <span>Thumbnail Image URL</span>
                                    </label>
                                    <input
                                        type="url"
                                        value={thumbnailPath}
                                        onChange={(e) => setThumbnailPath(e.target.value)}
                                        placeholder="https://images.unsplash.com/..."
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center space-x-2">
                                        <Upload className="h-4 w-4 text-indigo-400" />
                                        <span>Upload Image File</span>
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleThumbnailUpload}
                                        disabled={thumbnailUploading}
                                        className="block w-full text-xs text-gray-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-950 file:text-indigo-300 hover:file:bg-indigo-900/60 file:cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-900 justify-between items-center">
                            <span className="text-xs text-gray-500">
                                Current Status: <strong className="text-indigo-400 uppercase">{status}</strong>
                            </span>

                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center space-x-2 bg-gray-850 hover:bg-gray-800 border border-gray-800 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                                >
                                    <Save className="h-4 w-4" />
                                    <span>{saving ? 'Saving...' : 'Save Course Settings'}</span>
                                </button>

                                {status === 'draft' && isEditMode && (
                                    <button
                                        type="button"
                                        onClick={(e) => handleSubmitCourse(e, true)}
                                        disabled={saving}
                                        className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/10 cursor-pointer"
                                    >
                                        <Check className="h-4 w-4" />
                                        <span>Submit for Admin Approval</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </form>
                </div>

                {/* Right Column: Curriculum builder (Only visible in edit mode) */}
                <div className="bg-[#0a0e1a] border border-gray-800 rounded-3xl p-6 shadow-2xl space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-md font-bold text-white flex items-center space-x-2">
                            <Layers className="h-5 w-5 text-indigo-400" />
                            <span>Curriculum Builder</span>
                        </h2>
                        {isEditMode && (
                            <button
                                onClick={() => handleOpenLessonForm()}
                                className="p-1.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg transition-colors"
                                title="Add Lesson"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    {!isEditMode ? (
                        <div className="text-center py-12 border border-dashed border-gray-800 rounded-2xl p-6">
                            <ListCollapse className="h-8 w-8 text-gray-700 mx-auto mb-3" />
                            <p className="text-xs text-gray-500 leading-relaxed">
                                You must create the course and save details before you can add curriculum lessons.
                            </p>
                        </div>
                    ) : lessons.length === 0 ? (
                        <div className="text-center py-12 border border-dashed border-gray-800 rounded-2xl p-6">
                            <Plus className="h-8 w-8 text-gray-700 mx-auto mb-3" />
                            <p className="text-xs text-gray-500 mb-3">No lessons added to curriculum yet.</p>
                            <button
                                onClick={() => handleOpenLessonForm()}
                                className="bg-gray-805 hover:bg-indigo-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg border border-gray-800"
                            >
                                Create First Lesson
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4 max-h-[30rem] overflow-y-auto pr-1">
                            {lessons.map((lesson) => (
                                <div 
                                    key={lesson.id}
                                    className="p-3 border border-gray-850 bg-[#0d1323]/40 rounded-xl flex items-center justify-between hover:border-gray-750 transition-all group"
                                >
                                    <div className="min-w-0 pr-3">
                                        <span className="block text-[8px] text-indigo-400 font-bold uppercase tracking-wider">{lesson.module_title}</span>
                                        <p className="text-xs font-bold text-white mt-0.5 truncate">{lesson.title}</p>
                                        <span className="text-[10px] text-gray-500 mt-1 block">Sort: {lesson.sort_order} | Duration: {lesson.duration}m</span>
                                    </div>
                                    <div className="flex space-x-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleOpenLessonForm(lesson)}
                                            className="p-1.5 bg-gray-800 text-gray-400 hover:text-white rounded-md"
                                            title="Edit Lesson"
                                        >
                                            <Edit className="h-3 w-3" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteLesson(lesson.id)}
                                            className="p-1.5 bg-gray-800 text-gray-400 hover:text-red-400 rounded-md"
                                            title="Delete Lesson"
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quiz Builder (Only visible in edit mode) */}
                {isEditMode && (
                    <div className="bg-[#0a0e1a] border border-gray-800 rounded-3xl p-6 shadow-2xl space-y-6 mt-8">
                        <div className="flex justify-between items-center border-b border-gray-900 pb-3">
                            <h2 className="text-md font-bold text-white flex items-center space-x-2">
                                <HelpCircle className="h-5 w-5 text-indigo-400" />
                                <span>Course Quizzes</span>
                            </h2>
                            <button
                                onClick={() => setQuizFormOpen(true)}
                                className="p-1.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg transition-colors text-[10px] font-bold px-2.5 py-1.5 flex items-center space-x-1"
                            >
                                <Plus className="h-3 w-3" />
                                <span>Add Quiz</span>
                            </button>
                        </div>

                        {/* Quiz List */}
                        {courseQuizzes.length === 0 ? (
                            <p className="text-xs text-gray-500 text-center py-6">No quizzes created for this course outline yet.</p>
                        ) : (
                            <div className="space-y-3">
                                {courseQuizzes.map((quiz) => (
                                    <div key={quiz.id} className="p-3 border border-gray-850 bg-[#0d1323]/40 rounded-xl">
                                        <div className="flex justify-between items-center">
                                            <p className="text-xs font-bold text-white truncate">{quiz.title}</p>
                                            <span className="text-[9px] text-indigo-400 font-bold bg-indigo-950/20 px-2 py-0.5 rounded border border-indigo-900/10">Passing Score: {quiz.passing_score}%</span>
                                        </div>
                                        <p className="text-[10px] text-gray-500 mt-1">{quiz.questions?.length || 0} Questions</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Lesson modal Form */}
            {lessonFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setLessonFormOpen(false)} />
                    <div className="bg-[#0a0e1a] border border-gray-800 p-6 md:p-8 rounded-3xl max-w-lg w-full shadow-2xl relative z-10 space-y-6 max-h-[90vh] overflow-y-auto animate-scale-in">
                        <button 
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                            onClick={() => setLessonFormOpen(false)}
                        >
                            <X className="h-6 w-6" />
                        </button>
                        
                        <div>
                            <h2 className="text-xl font-bold text-white">
                                {editingLessonId ? 'Edit Curriculum Lesson' : 'Add Lesson to Curriculum'}
                            </h2>
                            <p className="text-xs text-gray-500 mt-1">Configure curriculum grouping modules and lesson materials.</p>
                        </div>

                        <form onSubmit={handleSaveLesson} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Module/Section Title</label>
                                <input
                                    type="text"
                                    required
                                    value={lessonModuleTitle}
                                    onChange={(e) => setLessonModuleTitle(e.target.value)}
                                    placeholder="e.g. Module 1: Core Fundamentals"
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Lesson Title</label>
                                <input
                                    type="text"
                                    required
                                    value={lessonTitle}
                                    onChange={(e) => setLessonTitle(e.target.value)}
                                    placeholder="e.g. Introduction & Setup"
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Short Description</label>
                                <input
                                    type="text"
                                    value={lessonDescription}
                                    onChange={(e) => setLessonDescription(e.target.value)}
                                    placeholder="Write a brief overview..."
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Study Notes (Markdown Content)</label>
                                <textarea
                                    rows={4}
                                    value={lessonContent}
                                    onChange={(e) => setLessonContent(e.target.value)}
                                    placeholder="Include references, instructions, or codes..."
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Video Resource URL (MP4)</label>
                                <input
                                    type="url"
                                    value={lessonVideoUrl}
                                    onChange={(e) => setLessonVideoUrl(e.target.value)}
                                    placeholder="https://www.w3schools.com/html/mov_bbb.mp4"
                                    className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Duration (minutes)</label>
                                    <input
                                        type="number"
                                        required
                                        min={1}
                                        value={lessonDuration}
                                        onChange={(e) => setLessonDuration(parseInt(e.target.value))}
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Sort Order</label>
                                    <input
                                        type="number"
                                        required
                                        min={1}
                                        value={lessonSortOrder}
                                        onChange={(e) => setLessonSortOrder(parseInt(e.target.value))}
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white"
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end gap-3 border-t border-gray-900">
                                <button
                                    type="button"
                                    onClick={() => setLessonFormOpen(false)}
                                    className="bg-transparent border border-gray-800 text-xs px-4 py-2 rounded-xl text-gray-400 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={lessonSaving}
                                    className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-lg"
                                >
                                    {lessonSaving ? 'Saving...' : 'Save Lesson'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Quiz Creation Modal */}
            {quizFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setQuizFormOpen(false)} />
                    <div className="bg-[#0a0e1a] border border-gray-800 p-6 md:p-8 rounded-3xl max-w-2xl w-full shadow-2xl relative z-10 space-y-6 max-h-[90vh] overflow-y-auto animate-scale-in">
                        <button 
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                            onClick={() => setQuizFormOpen(false)}
                        >
                            <X className="h-6 w-6" />
                        </button>
                        
                        <div>
                            <h2 className="text-xl font-bold text-white">Create Interactive Quiz</h2>
                            <p className="text-xs text-gray-500 mt-1">Design an MCQ knowledge check to test student comprehension.</p>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Quiz Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={quizTitle}
                                        onChange={(e) => setQuizTitle(e.target.value)}
                                        placeholder="e.g. Intermediate Assessment"
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Passing Score (%)</label>
                                    <input
                                        type="number"
                                        required
                                        min={1}
                                        max={100}
                                        value={quizPassingScore}
                                        onChange={(e) => setQuizPassingScore(parseInt(e.target.value))}
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Description</label>
                                    <textarea
                                        rows={2}
                                        value={quizDescription}
                                        onChange={(e) => setQuizDescription(e.target.value)}
                                        placeholder="Brief description of the quiz topics..."
                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Question list editor */}
                            <div className="space-y-4 pt-4 border-t border-gray-900">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Quiz Questions ({quizQuestions.length})</h3>
                                    <button
                                        type="button"
                                        onClick={handleAddQuestionDraft}
                                        className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        <span>Add Question</span>
                                    </button>
                                </div>

                                {quizQuestions.length === 0 ? (
                                    <p className="text-xs text-gray-500 text-center py-4">Add at least one question to the quiz.</p>
                                ) : (
                                    <div className="space-y-5">
                                        {quizQuestions.map((q, qIdx) => (
                                            <div key={qIdx} className="bg-[#0c1221] border border-gray-800 p-4 rounded-2xl space-y-4 relative">
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveQuestionDraft(qIdx)}
                                                    className="absolute top-4 right-4 text-gray-500 hover:text-red-400"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                                <div>
                                                    <label className="block text-[9px] text-gray-505 font-bold uppercase mb-1.5">Question {qIdx + 1}</label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={q.question_text}
                                                        onChange={(e) => handleUpdateQuestionText(qIdx, e.target.value)}
                                                        placeholder="Write the question..."
                                                        className="w-full bg-[#0d1323] border border-gray-800 rounded-xl px-4 py-2 text-xs text-white"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="block text-[9px] text-gray-550 font-bold uppercase">Options & Correct Indicator</label>
                                                    {q.options.map((opt, oIdx) => (
                                                        <div key={oIdx} className="flex items-center space-x-2">
                                                            <input
                                                                type="radio"
                                                                name={`correct_option_${qIdx}`}
                                                                checked={q.correct_option_index === oIdx}
                                                                onChange={() => handleUpdateCorrectOption(qIdx, oIdx)}
                                                                className="text-indigo-650"
                                                            />
                                                            <input
                                                                type="text"
                                                                required
                                                                value={opt}
                                                                onChange={(e) => handleUpdateOptionText(qIdx, oIdx, e.target.value)}
                                                                placeholder={`Option ${oIdx + 1}`}
                                                                className="flex-1 bg-[#0d1323] border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-white"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="pt-4 flex justify-end gap-3 border-t border-gray-900">
                            <button
                                type="button"
                                onClick={() => setQuizFormOpen(false)}
                                className="bg-transparent border border-gray-800 text-xs px-4 py-2 rounded-xl text-gray-400 hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveQuiz}
                                disabled={quizSaving || quizQuestions.length === 0}
                                className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-lg"
                            >
                                {quizSaving ? 'Saving Quiz...' : 'Create & Save Quiz'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
