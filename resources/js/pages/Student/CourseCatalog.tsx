import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Search, Filter, Star, BookOpen, Clock, Tag } from 'lucide-react';

interface Category {
    id: number;
    name: string;
    slug: string;
}

interface Course {
    id: number;
    title: string;
    slug: string;
    description: string;
    thumbnail_path: string;
    level: string;
    price: string;
    duration: number;
    average_rating: number;
    reviews_count: number;
    instructor?: { name: string };
    category?: { name: string };
}

export const CourseCatalog: React.FC = () => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters state
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [selectedLevel, setSelectedLevel] = useState<string>('');
    const [selectedSort, setSelectedSort] = useState<string>('latest');
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/api/courses/categories');
            setCategories(res.data);
        } catch (err) {
            console.error('Error fetching categories', err);
        }
    };

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const res = await api.get('/api/courses', {
                params: {
                    search,
                    category: selectedCategory,
                    level: selectedLevel,
                    sort: selectedSort,
                    page: currentPage
                }
            });
            setCourses(res.data.data || []);
            setTotalPages(res.data.last_page || 1);
        } catch (err) {
            console.error('Error fetching courses', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        fetchCourses();
    }, [search, selectedCategory, selectedLevel, selectedSort, currentPage]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchCourses();
    };

    const handleCategoryClick = (categorySlug: string) => {
        setSelectedCategory(prev => prev === categorySlug ? '' : categorySlug);
        setCurrentPage(1);
    };

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white">Course Catalog</h1>
                <p className="text-sm text-gray-400 mt-2">Discover high-quality courses taught by industry veterans.</p>
            </div>

            {/* Filter controls row */}
            <div className="flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
                {/* Search Bar */}
                <form onSubmit={handleSearchSubmit} className="w-full lg:max-w-md relative">
                    <input
                        type="text"
                        placeholder="Search courses..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-[#0a0e1a]/85 border border-gray-805 text-sm rounded-xl pl-11 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300"
                    />
                    <Search className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
                </form>

                {/* Level Sort Dropdowns */}
                <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                    {/* Level */}
                    <div className="relative flex-1 lg:flex-none">
                        <select
                            value={selectedLevel}
                            onChange={(e) => { setSelectedLevel(e.target.value); setCurrentPage(1); }}
                            className="w-full bg-[#0a0e1a]/85 border border-gray-800 text-sm rounded-xl px-4 py-3 text-gray-300 focus:outline-none focus:border-indigo-500 transition-colors"
                        >
                            <option value="">All Levels</option>
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                        </select>
                    </div>

                    {/* Sort */}
                    <div className="relative flex-1 lg:flex-none">
                        <select
                            value={selectedSort}
                            onChange={(e) => { setSelectedSort(e.target.value); setCurrentPage(1); }}
                            className="w-full bg-[#0a0e1a]/85 border border-gray-800 text-sm rounded-xl px-4 py-3 text-gray-300 focus:outline-none focus:border-indigo-500 transition-colors"
                        >
                            <option value="latest">Latest</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Categories Pills */}
            <div className="flex flex-wrap gap-2.5 pb-2">
                <button
                    onClick={() => { setSelectedCategory(''); setCurrentPage(1); }}
                    className={`text-xs px-4 py-2 rounded-full border transition-all duration-300 ${
                        selectedCategory === ''
                            ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/10'
                            : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-200'
                    }`}
                >
                    All Categories
                </button>
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => handleCategoryClick(cat.slug)}
                        className={`text-xs px-4 py-2 rounded-full border transition-all duration-300 ${
                            selectedCategory === cat.slug
                                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/10'
                                : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-200'
                        }`}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>

            {/* Catalog Grid */}
            {loading ? (
                <div className="flex items-center justify-center min-h-[40vh]">
                    <div className="h-8 w-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                </div>
            ) : courses.length === 0 ? (
                <div className="bg-[#0a0e1a]/40 border border-gray-800/50 p-16 text-center rounded-2xl">
                    <BookOpen className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 font-medium">No courses found matching your criteria.</p>
                </div>
            ) : (
                <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {courses.map((course) => (
                            <Link 
                                key={course.id}
                                to={`/courses/${course.slug}`}
                                className="bg-[#0a0e1a]/80 border border-gray-800 hover:border-gray-750 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col group"
                            >
                                {/* Thumbnail */}
                                <div className="relative h-48 bg-gray-900 overflow-hidden">
                                    <img 
                                        src={course.thumbnail_path} 
                                        alt={course.title}
                                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                                    />
                                    {course.category && (
                                        <span className="absolute top-4 left-4 bg-indigo-950/80 backdrop-blur-sm text-indigo-400 border border-indigo-900/50 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                                            {course.category.name}
                                        </span>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                                            <span>{course.level}</span>
                                            <span className="flex items-center space-x-1 text-amber-400">
                                                <Star className="h-3.5 w-3.5 fill-current" />
                                                <span>{course.average_rating} ({course.reviews_count})</span>
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                                            {course.title}
                                        </h3>
                                        <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                                            {course.description}
                                        </p>
                                    </div>

                                    {/* Footer Info */}
                                    <div className="pt-4 border-t border-gray-900 flex justify-between items-center">
                                        <span className="text-xs text-gray-500">by {course.instructor?.name}</span>
                                        <span className="text-lg font-extrabold text-white">
                                            {parseFloat(course.price) === 0 ? 'Free' : `$${course.price}`}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center space-x-4 pt-4">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                className="bg-[#0a0e1a] border border-gray-800 text-xs px-4 py-2 rounded-xl text-gray-400 hover:text-white disabled:opacity-50 transition-colors"
                            >
                                Previous
                            </button>
                            <span className="text-xs text-gray-500">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                className="bg-[#0a0e1a] border border-gray-800 text-xs px-4 py-2 rounded-xl text-gray-400 hover:text-white disabled:opacity-50 transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
