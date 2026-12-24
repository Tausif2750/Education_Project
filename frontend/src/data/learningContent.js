export const chapters = [
  {
    id: 1,
    title: 'Getting Started',
    lessons: [
      {
        id: 1,
        title: 'Welcome to the Course',
        duration: '8 min',
        description: 'Meet your instructor, understand the course roadmap, and prepare your learning workspace.',
        video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      },
      {
        id: 2,
        title: 'Course Overview',
        duration: '12 min',
        description: 'Review the learning objectives and see how each project builds toward the final course outcome.',
        video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      },
    ],
  },
  {
    id: 2,
    title: 'Core Concepts',
    lessons: [
      {
        id: 3,
        title: 'Understanding the Fundamentals',
        duration: '18 min',
        description: 'Learn the essential concepts and vocabulary needed for the lessons that follow.',
        video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      },
      {
        id: 4,
        title: 'Building a Strong Foundation',
        duration: '22 min',
        description: 'Apply foundational skills through a guided example and practical decision-making exercises.',
        video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      },
      {
        id: 5,
        title: 'Professional Workflow',
        duration: '16 min',
        description: 'Use a repeatable workflow to organize work, review progress, and avoid common mistakes.',
        video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
      },
    ],
  },
  {
    id: 3,
    title: 'Projects and Practice',
    lessons: [
      {
        id: 6,
        title: 'Planning the Project',
        duration: '20 min',
        description: 'Plan a practical project by defining goals, requirements, milestones, and success criteria.',
        video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      },
      {
        id: 7,
        title: 'Building and Testing',
        duration: '30 min',
        description: 'Build the project step by step and test every completed stage before moving forward.',
        video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      },
      {
        id: 8,
        title: 'Final Review',
        duration: '14 min',
        description: 'Review the completed project, improve final details, and prepare it for presentation.',
        video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
      },
    ],
  },
]

export const allLessons = chapters.flatMap((chapter) =>
  chapter.lessons.map((lesson) => ({ ...lesson, chapterId: chapter.id, chapterTitle: chapter.title })),
)
