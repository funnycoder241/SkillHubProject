<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Enrollment;
use App\Models\Progress;
use App\Models\Bookmark;
use App\Models\Review;
use App\Models\Certificate;
use App\Models\Notification;
use App\Models\Profile;
use App\Models\InstructorProfile;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\QuizAttempt;
use App\Models\Comment;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Users
        $admin = User::create([
            'name' => 'SkillHub Admin',
            'email' => 'admin@skillhub.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'bio' => 'Lead administrator of SkillHub platform.',
            'profile_photo_path' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80',
        ]);

        $instructor1 = User::create([
            'name' => 'Dr. Sarah Jenkins',
            'email' => 'instructor1@skillhub.com',
            'password' => Hash::make('password'),
            'role' => 'instructor',
            'bio' => 'Senior Software Architect with 15+ years experience teaching Laravel, React, and Node.js. Former Technical Lead at Stripe.',
            'profile_photo_path' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&h=256&q=80',
        ]);

        $instructor2 = User::create([
            'name' => 'Alex Rivers',
            'email' => 'instructor2@skillhub.com',
            'password' => Hash::make('password'),
            'role' => 'instructor',
            'bio' => 'Product designer and design systems consultant. Previously led UX design systems at Figma and Notion.',
            'profile_photo_path' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&h=256&q=80',
        ]);

        $instructor3 = User::create([
            'name' => 'Maya Lin',
            'email' => 'instructor3@skillhub.com',
            'password' => Hash::make('password'),
            'role' => 'instructor',
            'bio' => 'AI researcher and former machine learning engineer at Google Brain. Specializing in deep learning, LLMs, and Python neural networks.',
            'profile_photo_path' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&h=256&q=80',
        ]);

        $instructor4 = User::create([
            'name' => 'James Carter',
            'email' => 'instructor4@skillhub.com',
            'password' => Hash::make('password'),
            'role' => 'instructor',
            'bio' => 'Cloud systems engineer and cybersecurity auditor. Over 10 years experience helping SaaS startups secure AWS, Kubernetes, and Docker environments.',
            'profile_photo_path' => 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&h=256&q=80',
        ]);

        $student1 = User::create([
            'name' => 'Jane Student',
            'email' => 'student@skillhub.com',
            'password' => Hash::make('password'),
            'role' => 'student',
            'bio' => 'Aspiring full-stack engineer and designer. Passionate about beautiful interfaces and scalable backends.',
            'profile_photo_path' => 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=256&h=256&q=80',
        ]);

        $student2 = User::create([
            'name' => 'Mark Student',
            'email' => 'student2@skillhub.com',
            'password' => Hash::make('password'),
            'role' => 'student',
            'bio' => 'Career switcher learning computer science fundamentals.',
            'profile_photo_path' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&h=256&q=80',
        ]);

        // 2. Create User Profiles
        Profile::create([
            'user_id' => $student1->id,
            'skills' => ['React', 'TypeScript', 'TailwindCSS', 'CSS Grid', 'HTML5'],
            'preferred_level' => 'intermediate',
            'github_profile' => 'https://github.com/janestudent',
            'linkedin_profile' => 'https://linkedin.com/in/janestudent',
        ]);

        Profile::create([
            'user_id' => $student2->id,
            'skills' => ['PHP', 'HTML', 'JavaScript'],
            'preferred_level' => 'beginner',
            'github_profile' => 'https://github.com/markstudent',
            'linkedin_profile' => 'https://linkedin.com/in/markstudent',
        ]);

        // Create Instructor Profiles
        InstructorProfile::create([
            'user_id' => $instructor1->id,
            'organization' => 'Tech Academy Online',
            'title' => 'Director of Curriculum',
            'website' => 'https://sarahjenkins.tech',
            'approved' => true,
        ]);

        InstructorProfile::create([
            'user_id' => $instructor2->id,
            'organization' => 'Creative Design Studio',
            'title' => 'Principal UX Consultant',
            'website' => 'https://alexrivers.design',
            'approved' => true,
        ]);

        InstructorProfile::create([
            'user_id' => $instructor3->id,
            'organization' => 'Cognitive Labs',
            'title' => 'Lead AI Scientist',
            'website' => 'https://mayalin.ai',
            'approved' => true,
        ]);

        InstructorProfile::create([
            'user_id' => $instructor4->id,
            'organization' => 'SecOps Group',
            'title' => 'Principal Cloud Consultant',
            'website' => 'https://jamescarter.sec',
            'approved' => true,
        ]);

        // 3. Create Categories
        $catWeb = Category::create([
            'name' => 'Web Development',
            'slug' => 'web-development',
            'description' => 'Learn fullstack engineering, APIs, Laravel, React, TypeScript, and modern dev tools.',
        ]);

        $catAI = Category::create([
            'name' => 'AI/ML',
            'slug' => 'ai-ml',
            'description' => 'Machine learning, deep neural networks, generative AI models, and data pipelines.',
        ]);

        $catDesign = Category::create([
            'name' => 'UI/UX Design',
            'slug' => 'ui-ux',
            'description' => 'Master wireframing, prototyping, design systems, Figma, and usability principles.',
        ]);

        $catCloud = Category::create([
            'name' => 'Cloud & DevOps',
            'slug' => 'cloud',
            'description' => 'Explore Docker, Kubernetes, AWS cloud infrastructure, and CI/CD pipelines.',
        ]);

        $catCyber = Category::create([
            'name' => 'Cybersecurity',
            'slug' => 'cybersecurity',
            'description' => 'Ethical hacking, web penetration testing, network auditing, and secure coding patterns.',
        ]);

        // 4. Create 12 Courses
        // ------------------
        // Course 1: Laravel (Sarah Jenkins)
        $courseLaravel = Course::create([
            'title' => 'Mastering Laravel & RESTful APIs',
            'slug' => 'mastering-laravel-and-restful-apis',
            'description' => 'Take your PHP skills to the next level by building production-grade SaaS APIs using modern Laravel practices. This course covers Eloquent relationships, resource caching, custom middleware, API versioning, robust validation, and Sanctum token auth.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor1->id,
            'category_id' => $catWeb->id,
            'level' => 'intermediate',
            'duration' => 120,
            'price' => 49.99,
            'status' => 'published',
        ]);

        // Course 2: React & TS (Sarah Jenkins)
        $courseReact = Course::create([
            'title' => 'Next-Gen React & TypeScript Applications',
            'slug' => 'next-gen-react-and-typescript-applications',
            'description' => 'Dive deep into TypeScript type-safety in React 18+. We will explore dynamic generic components, design pattern architecture, customized hooks, context optimization, and state synchronization with RESTful API layers.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor1->id,
            'category_id' => $catWeb->id,
            'level' => 'advanced',
            'duration' => 180,
            'price' => 79.99,
            'status' => 'published',
        ]);

        // Course 3: Figma Design Systems (Alex Rivers)
        $courseDesign = Course::create([
            'title' => 'Advanced Design Systems in Figma',
            'slug' => 'advanced-design-systems-in-figma',
            'description' => 'Learn how to construct scalable design systems in Figma. Understand tokenization, component states, variants, auto layout 4.0, dark mode setups, and seamless handoff techniques to react-tailcode frontend systems.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor2->id,
            'category_id' => $catDesign->id,
            'level' => 'beginner',
            'duration' => 90,
            'price' => 29.99,
            'status' => 'published',
        ]);

        // Course 4: ML Foundations (Maya Lin)
        $courseML = Course::create([
            'title' => 'Machine Learning & Neural Networks',
            'slug' => 'machine-learning-and-neural-networks',
            'description' => 'Get a comprehensive introduction to machine learning algorithms, statistical analysis, model fitting, and deep learning structures using Python, PyTorch, and NumPy. Build a neural network from scratch.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor3->id,
            'category_id' => $catAI->id,
            'level' => 'intermediate',
            'duration' => 200,
            'price' => 59.99,
            'status' => 'published',
        ]);

        // Course 5: GenAI LLMs (Maya Lin)
        $courseGenAI = Course::create([
            'title' => 'Generative AI & LLMs in Production',
            'slug' => 'generative-ai-and-llms-in-production',
            'description' => 'Build AI-powered applications with LangChain, OpenAI, and HuggingFace. Discover prompt engineering, retrieval-augmented generation (RAG), vector databases (Pinecone, Chroma), fine-tuning models, and cloud scalability.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1684369175833-31f9b3b8c6e2?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor3->id,
            'category_id' => $catAI->id,
            'level' => 'advanced',
            'duration' => 150,
            'price' => 89.99,
            'status' => 'published',
        ]);

        // Course 6: Docker (James Carter)
        $courseDocker = Course::create([
            'title' => 'Dockerizing SaaS Applications for Production',
            'slug' => 'dockerizing-saas-applications-for-production',
            'description' => 'Step-by-step instructions on wrapping Laravel, React, and MySQL databases inside Docker containers. Build secure compose scripts, multi-stage build workflows, load balancer proxies, and set up automatic deployments.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor4->id,
            'category_id' => $catCloud->id,
            'level' => 'advanced',
            'duration' => 150,
            'price' => 99.99,
            'status' => 'pending_approval',
        ]);

        // Course 7: Kubernetes (James Carter)
        $courseK8s = Course::create([
            'title' => 'Kubernetes Orchestration & Helm Charts',
            'slug' => 'kubernetes-orchestration-and-helm-charts',
            'description' => 'Scale containers reliably across clusters. Learn K8s configuration objects (Pods, Services, Deployments, Ingress), Helm chart construction, secret management, monitoring, and zero-downtime rolling updates.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor4->id,
            'category_id' => $catCloud->id,
            'level' => 'advanced',
            'duration' => 180,
            'price' => 119.99,
            'status' => 'published',
        ]);

        // Course 8: AWS Architect (James Carter)
        $courseAWS = Course::create([
            'title' => 'AWS Cloud Architecture Practitioner',
            'slug' => 'aws-cloud-architecture-practitioner',
            'description' => 'A comprehensive review of core Amazon Web Services: VPC setup, IAM user access policies, EC2 scalability, S3 buckets, RDS database scaling, serverless Lambda functions, and cost management policies.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor4->id,
            'category_id' => $catCloud->id,
            'level' => 'beginner',
            'duration' => 110,
            'price' => 69.99,
            'status' => 'published',
        ]);

        // Course 9: Ethical Hacking (James Carter)
        $courseHacking = Course::create([
            'title' => 'Cybersecurity Fundamentals & Ethical Hacking',
            'slug' => 'cybersecurity-fundamentals-and-ethical-hacking',
            'description' => 'Explore the essentials of modern computer security: network reconnaissance, active port scans, cryptography tokens, buffer overflows, firewalls, and defense architectures for enterprise networks.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor4->id,
            'category_id' => $catCyber->id,
            'level' => 'beginner',
            'duration' => 140,
            'price' => 49.99,
            'status' => 'published',
        ]);

        // Course 10: Pen Testing (James Carter)
        $coursePenTest = Course::create([
            'title' => 'Web Application Penetration Testing',
            'slug' => 'web-application-penetration-testing',
            'description' => 'Learn how to detect and exploit OWASP Top 10 vulnerabilities (SQLi, XSS, CSRF, SSRF) inside secure sandbox environments. Develop actionable recommendations for securing web systems.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor4->id,
            'category_id' => $catCyber->id,
            'level' => 'intermediate',
            'duration' => 130,
            'price' => 79.99,
            'status' => 'draft',
        ]);

        // Course 11: Mobile Design (Alex Rivers)
        $courseMobileDesign = Course::create([
            'title' => 'Sleek Mobile App Design & Prototyping',
            'slug' => 'sleek-mobile-app-design-and-prototyping',
            'description' => 'A focused guide to mobile UI layouts. Learn layout guidelines for iOS Human Interface Guidelines and Google Material Design, dynamic screen sizing, micro-interactions, and beautiful wireframing styles.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor2->id,
            'category_id' => $catDesign->id,
            'level' => 'intermediate',
            'duration' => 90,
            'price' => 39.99,
            'status' => 'published',
        ]);

        // Course 12: Node Microservices (Sarah Jenkins)
        $courseNodeMicro = Course::create([
            'title' => 'Node.js Microservices & Event-Driven Systems',
            'slug' => 'node-js-microservices-and-event-driven-systems',
            'description' => 'Build highly available microservices. Implement event-driven streams using RabbitMQ and Redis, configure API Gateway routing, trace distributed logs, and set up state isolation across micro-databases.',
            'thumbnail_path' => 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=800&q=80',
            'instructor_id' => $instructor1->id,
            'category_id' => $catWeb->id,
            'level' => 'advanced',
            'duration' => 160,
            'price' => 54.99,
            'status' => 'published',
        ]);

        // 5. Create Lessons for Courses
        // -----------------------------
        // Lessons for Course 1: Laravel
        $l1 = Lesson::create([
            'course_id' => $courseLaravel->id,
            'module_title' => 'Module 1: Introduction & Architecture',
            'title' => 'Course Overview & Local Environment Setup',
            'description' => 'Understand the scope of this course and configure PHP, Composer, and Laravel locally.',
            'content' => "### Introduction to Laravel API Development\nIn this lesson, we cover:\n1. Setting up PHP 8.2+ and Composer.\n2. Installing Laravel via Command Line.\n3. Reviewing folder architecture: `app/Http/Controllers`, `routes/api.php`, and `config/`.\n4. Connecting a MySQL or SQLite database in `.env`.",
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 20,
            'sort_order' => 1,
        ]);

        $l2 = Lesson::create([
            'course_id' => $courseLaravel->id,
            'module_title' => 'Module 1: Introduction & Architecture',
            'title' => 'Routing, Requests, and JSON Responses',
            'description' => 'Configure GET, POST, PUT, and DELETE API routing, and build standard JSON response headers.',
            'content' => "### Routing & Responses\nLearn how to define routes in `routes/api.php`:\n```php\nRoute::get(\"/courses\", [CourseController::class, \"index\"]);\n```\nUse Laravel request verification and validation:\n```php\n\$validated = \$request->validate([\n    \"title\" => \"required|string|max:255\"\n]);\n```\nReturn API JSON responses using helper resources.",
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 25,
            'sort_order' => 2,
        ]);

        $l3 = Lesson::create([
            'course_id' => $courseLaravel->id,
            'module_title' => 'Module 2: Eloquent ORM',
            'title' => 'Database Migrations & Relationships',
            'description' => 'Master complex table joins, foreign keys, cascading deletions, and Laravel relationship methods.',
            'content' => "### Eloquent ORM\nLearn about:\n- **One-to-Many Relationships**: A course has many lessons.\n- **Many-to-Many Relationships**: A student can enroll in many courses.\n- **Foreign Key Constraints**: Configuring `constrained()->onDelete(\"cascade\")` in migrations.\n- Eager Loading using `with()` to prevent N+1 query problems in database fetching.",
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 35,
            'sort_order' => 3,
        ]);

        $l4 = Lesson::create([
            'course_id' => $courseLaravel->id,
            'module_title' => 'Module 2: Eloquent ORM',
            'title' => 'API Resources & Data Serialization',
            'description' => 'Construct Eloquent Resource classes to format, filter, and secure output properties.',
            'content' => "### API Resources\nTransform database models into customized JSON objects using:\n`php artisan make:resource CourseResource`\n\nDefine customized structures:\n```php\nreturn [\n    \"id\" => \$this->id,\n    \"title\" => \$this->title,\n    \"instructor\" => \$this->instructor->name\n];\n```",
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 40,
            'sort_order' => 4,
        ]);

        // Lessons for Course 3: Figma Design Systems
        $lf1 = Lesson::create([
            'course_id' => $courseDesign->id,
            'module_title' => 'Module 1: Foundations',
            'title' => 'What is a Design System?',
            'description' => 'Introduction to UI atomic design principles and visual brand tokenization.',
            'content' => 'Introduction to Design Systems: Typography, Grid, and Color palettes.',
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 25,
            'sort_order' => 1,
        ]);

        $lf2 = Lesson::create([
            'course_id' => $courseDesign->id,
            'module_title' => 'Module 1: Foundations',
            'title' => 'Auto Layout 4.0 & Flexbox Alignments',
            'description' => 'Master complex UI responsive alignments using Figma Auto Layout options.',
            'content' => 'How to align items, apply padding, and responsive constraints inside components.',
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 35,
            'sort_order' => 2,
        ]);

        $lf3 = Lesson::create([
            'course_id' => $courseDesign->id,
            'module_title' => 'Module 2: Components',
            'title' => 'Interactive Components & Variable States',
            'description' => 'Construct animated buttons, inputs, and dropdown panels with variants in Figma.',
            'content' => 'Master interactive components: Hover, Focus, Active, and Disabled states.',
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 30,
            'sort_order' => 3,
        ]);

        // Lessons for Course 2: React
        $lr1 = Lesson::create([
            'course_id' => $courseReact->id,
            'module_title' => 'Module 1: TypeScript Integrations',
            'title' => 'TypeScript Config & Dynamic Props',
            'description' => 'Configure strictly-typed React functional components and declare interfaces.',
            'content' => 'How to write typed React props, generic components, and custom TS hooks.',
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 30,
            'sort_order' => 1,
        ]);

        // Lessons for Course 4: ML Foundations
        $lm1 = Lesson::create([
            'course_id' => $courseML->id,
            'module_title' => 'Module 1: Fundamentals',
            'title' => 'Introduction to Python Data Stacks',
            'description' => 'Learn how to use NumPy and Pandas for data preparation and array math.',
            'content' => 'Overview of matrix multiplication, pandas dataframes, and data cleaning pipelines.',
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 30,
            'sort_order' => 1,
        ]);

        // Lessons for Course 8: AWS Practitioner
        $la1 = Lesson::create([
            'course_id' => $courseAWS->id,
            'module_title' => 'Module 1: Core Services',
            'title' => 'Introduction to Amazon EC2 and VPC Networking',
            'description' => 'Configure your first virtual compute instances and subnets within virtual private clouds.',
            'content' => 'Step-by-step setup of VPCs, Route Tables, and deploying EC2 instances with security groups.',
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 45,
            'sort_order' => 1,
        ]);

        // Lessons for Course 9: Hacking
        $lh1 = Lesson::create([
            'course_id' => $courseHacking->id,
            'module_title' => 'Module 1: Security Lab Setup',
            'title' => 'Installing Kali Linux in Sandbox Environments',
            'description' => 'Prepare a secure lab using VirtualBox and explore network reconnaissance commands.',
            'content' => 'Setup guide for Kali Linux virtual machine, using nmap, and capturing local ping requests.',
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 35,
            'sort_order' => 1,
        ]);

        // Lessons for Course 6: Docker (Pending approval)
        $ld1 = Lesson::create([
            'course_id' => $courseDocker->id,
            'module_title' => 'Module 1: Basics',
            'title' => 'Writing Your First Dockerfile',
            'description' => 'Understanding image layers and container builds.',
            'content' => 'Dockerfile options: FROM, RUN, COPY, EXPOSE, and CMD statements.',
            'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
            'duration' => 20,
            'sort_order' => 1,
        ]);

        // 6. Create Quizzes
        // ----------------
        $quizLaravel = Quiz::create([
            'course_id' => $courseLaravel->id,
            'title' => 'Eloquent ORM & API Security Quiz',
            'description' => 'Test your understanding of Eloquent relations, eager loading, and API token security in Laravel.',
            'passing_score' => 70,
        ]);

        QuizQuestion::create([
            'quiz_id' => $quizLaravel->id,
            'question_text' => 'Which Laravel relationship method represents a one-to-many relationship?',
            'options' => ['hasMany', 'belongsTo', 'belongsToMany', 'hasOne'],
            'correct_option_index' => 0,
        ]);

        QuizQuestion::create([
            'quiz_id' => $quizLaravel->id,
            'question_text' => 'What middleware checks for Sanctum session cookies or bearer tokens on incoming API requests?',
            'options' => ['auth', 'auth:sanctum', 'api.auth', 'sanctum'],
            'correct_option_index' => 1,
        ]);

        QuizQuestion::create([
            'quiz_id' => $quizLaravel->id,
            'question_text' => 'How do you prevent the N+1 database query problem in Laravel Eloquent?',
            'options' => ['Using lazy loading', 'Using eager loading (with() method)', 'Using chunk queries', 'It is not possible'],
            'correct_option_index' => 1,
        ]);

        $quizDesign = Quiz::create([
            'course_id' => $courseDesign->id,
            'title' => 'Figma Components & Auto Layout Quiz',
            'description' => 'Check your knowledge of variables, auto layouts, and component states.',
            'passing_score' => 80,
        ]);

        QuizQuestion::create([
            'quiz_id' => $quizDesign->id,
            'question_text' => 'What is the main feature of Figma Auto Layout?',
            'options' => ['Adding vectors', 'Creating responsive components with padding/alignments', 'Applying color presets', 'Generating code exports'],
            'correct_option_index' => 1,
        ]);

        // 7. Create Enrollments and Student Progress
        // ------------------------------------------
        // Student 1 (Jane) enrollments
        $enrollmentLaravel1 = Enrollment::create([
            'user_id' => $student1->id,
            'course_id' => $courseLaravel->id,
            'price_paid' => 49.99,
        ]);
        Progress::create([
            'enrollment_id' => $enrollmentLaravel1->id,
            'lesson_id' => $l1->id,
            'completed_at' => now()->subDays(3),
        ]);
        Progress::create([
            'enrollment_id' => $enrollmentLaravel1->id,
            'lesson_id' => $l2->id,
            'completed_at' => now()->subDays(1),
        ]);

        $enrollmentFigma1 = Enrollment::create([
            'user_id' => $student1->id,
            'course_id' => $courseDesign->id,
            'price_paid' => 29.99,
        ]);
        Progress::create([
            'enrollment_id' => $enrollmentFigma1->id,
            'lesson_id' => $lf1->id,
            'completed_at' => now()->subDays(2),
        ]);

        $enrollmentML1 = Enrollment::create([
            'user_id' => $student1->id,
            'course_id' => $courseML->id,
            'price_paid' => 59.99,
        ]);
        Progress::create([
            'enrollment_id' => $enrollmentML1->id,
            'lesson_id' => $lm1->id,
            'completed_at' => now()->subDays(4),
        ]);

        $enrollmentAWS1 = Enrollment::create([
            'user_id' => $student1->id,
            'course_id' => $courseAWS->id,
            'price_paid' => 69.99,
        ]);

        // Student 2 (Mark) enrollments
        $enrollmentLaravel2 = Enrollment::create([
            'user_id' => $student2->id,
            'course_id' => $courseLaravel->id,
            'price_paid' => 49.99,
            'completed_at' => now()->subDay(),
        ]);
        Progress::create([
            'enrollment_id' => $enrollmentLaravel2->id,
            'lesson_id' => $l1->id,
            'completed_at' => now()->subDays(5),
        ]);
        Progress::create([
            'enrollment_id' => $enrollmentLaravel2->id,
            'lesson_id' => $l2->id,
            'completed_at' => now()->subDays(4),
        ]);
        Progress::create([
            'enrollment_id' => $enrollmentLaravel2->id,
            'lesson_id' => $l3->id,
            'completed_at' => now()->subDays(2),
        ]);
        Progress::create([
            'enrollment_id' => $enrollmentLaravel2->id,
            'lesson_id' => $l4->id,
            'completed_at' => now()->subDay(),
        ]);

        $enrollmentHack2 = Enrollment::create([
            'user_id' => $student2->id,
            'course_id' => $courseHacking->id,
            'price_paid' => 49.99,
        ]);

        $enrollmentReact2 = Enrollment::create([
            'user_id' => $student2->id,
            'course_id' => $courseReact->id,
            'price_paid' => 79.99,
        ]);

        // Additional mock enrollments for instructors stats
        // Course 1 (Laravel) gets more enrollments
        Enrollment::create(['user_id' => $admin->id, 'course_id' => $courseLaravel->id, 'price_paid' => 49.99]);
        // Course 3 (Figma) gets more enrollments
        Enrollment::create(['user_id' => $student2->id, 'course_id' => $courseDesign->id, 'price_paid' => 29.99]);
        // Course 7 (Kubernetes)
        Enrollment::create(['user_id' => $student1->id, 'course_id' => $courseK8s->id, 'price_paid' => 119.99]);
        Enrollment::create(['user_id' => $student2->id, 'course_id' => $courseK8s->id, 'price_paid' => 119.99]);
        // Course 12 (Node Microservices)
        Enrollment::create(['user_id' => $student1->id, 'course_id' => $courseNodeMicro->id, 'price_paid' => 54.99]);

        // 8. Issue certificate for Student 2
        Certificate::create([
            'user_id' => $student2->id,
            'course_id' => $courseLaravel->id,
            'certificate_code' => 'CERT-' . strtoupper(Str::random(4)) . '-' . strtoupper(Str::random(4)),
            'issued_at' => now()->subDay(),
        ]);

        // 9. Create Quiz Attempt
        QuizAttempt::create([
            'user_id' => $student2->id,
            'quiz_id' => $quizLaravel->id,
            'score' => 100,
            'passed' => true,
        ]);

        // 10. Bookmarks
        Bookmark::create([
            'user_id' => $student1->id,
            'course_id' => $courseReact->id,
        ]);

        // 11. Reviews
        Review::create([
            'user_id' => $student2->id,
            'course_id' => $courseLaravel->id,
            'rating' => 5,
            'review_text' => 'Outstanding structure! The lesson content and Docker/Sanctum configuration details are extremely production-friendly. Highly recommended.',
        ]);

        Review::create([
            'user_id' => $student1->id,
            'course_id' => $courseDesign->id,
            'rating' => 4,
            'review_text' => 'Very clear guide to Figma components. Learned auto layout details that saved me hours of web design alignment work.',
        ]);

        Review::create([
            'user_id' => $student1->id,
            'course_id' => $courseML->id,
            'rating' => 5,
            'review_text' => 'Superb presentation of mathematical models in neural networks! Best python introductory AI course out there.',
        ]);

        // 12. Discussion Comments
        $c1 = Comment::create([
            'lesson_id' => $l1->id,
            'user_id' => $student1->id,
            'comment_text' => 'Great introduction! The configuration steps were very clear. Can we deploy this structure to AWS Elastic Beanstalk as well?',
        ]);

        Comment::create([
            'lesson_id' => $l1->id,
            'user_id' => $instructor1->id,
            'parent_id' => $c1->id,
            'comment_text' => 'Yes Jane, you can deploy it to Elastic Beanstalk. In that case, make sure to add your database environment variables inside the Beanstalk dashboard so they override the local .env settings.',
        ]);

        $c2 = Comment::create([
            'lesson_id' => $l1->id,
            'user_id' => $student2->id,
            'comment_text' => 'Is there a pdf attachment for the environment configuration shortcuts?',
        ]);

        Comment::create([
            'lesson_id' => $l1->id,
            'user_id' => $student1->id,
            'parent_id' => $c2->id,
            'comment_text' => 'Yes Mark, Dr. Jenkins uploaded it inside the lesson attachments section, you can download it from the top resources panel.',
        ]);

        // 13. Notifications
        Notification::create([
            'user_id' => $student1->id,
            'title' => 'Welcome to SkillHub!',
            'message' => 'Your student account is successfully set up. Dive into our course catalog and upgrade your tech skills today.',
            'type' => 'info',
        ]);

        Notification::create([
            'user_id' => $student1->id,
            'title' => 'Enrolled Successfully',
            'message' => 'You enrolled in "Mastering Laravel & RESTful APIs". Access your curriculum from your dashboard.',
            'type' => 'enrollment',
        ]);

        Notification::create([
            'user_id' => $instructor1->id,
            'title' => 'New Student Enrollment',
            'message' => 'Jane Student enrolled in "Mastering Laravel & RESTful APIs". You now have 3 active students in this course.',
            'type' => 'enrollment',
        ]);

        Notification::create([
            'user_id' => $instructor1->id,
            'title' => 'Course Submission Pending',
            'message' => 'Your course "Dockerizing SaaS Applications for Production" was submitted and is awaiting administrator review.',
            'type' => 'approval',
        ]);
    }
}
