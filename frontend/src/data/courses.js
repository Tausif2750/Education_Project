const courseDetails = {
  description:
    "Build practical, job-ready skills through clear explanations, guided exercises, and real-world projects.",
  duration: "18 hours",
  lessons: 42,
  instructorTitle: "Senior Industry Instructor",
  instructorBio:
    "An experienced educator and industry professional focused on practical, accessible learning.",
  learn: [
    "Create polished, real-world projects",
    "Apply professional workflows and tools",
    "Solve common problems with confidence",
    "Build a strong portfolio foundation",
  ],
  syllabus: [
    { title: "Getting Started", lessons: 6, duration: "2h 10m" },
    { title: "Core Concepts", lessons: 10, duration: "4h 25m" },
    { title: "Applied Projects", lessons: 12, duration: "6h 05m" },
    { title: "Advanced Techniques", lessons: 8, duration: "3h 20m" },
  ],
  reviews: [
    {
      name: "Olivia Brown",
      rating: 5,
      text: "Clear lessons and excellent real-world examples.",
    },
    {
      name: "James Wilson",
      rating: 5,
      text: "Well structured and immediately useful for my work.",
    },
    {
      name: "Sophia Davis",
      rating: 4,
      text: "A practical course with a good balance of theory and practice.",
    },
  ],
};

export const courses = [
  {
    id: 1,
    title: "Complete Web Development Bootcamp",
    instructor: "Sarah Johnson",
    instructorAvatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
    rating: 4.9,
    reviewsCount: 2840,
    price: 4999,
    priceLabel: "₹4,999",
    category: "Development",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80",
    ...courseDetails,
  },
  {
    id: 2,
    title: "UI/UX Design Masterclass",
    instructor: "Michael Chen",
    instructorAvatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    rating: 4.8,
    reviewsCount: 1920,
    price: 2999,
    priceLabel: "₹2,999",
    category: "Design",
    image:
      "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=900&q=80",
    ...courseDetails,
  },
  {
    id: 3,
    title: "Digital Marketing Strategy",
    instructor: "Emma Williams",
    instructorAvatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    rating: 4.7,
    reviewsCount: 1560,
    price: 1499,
    priceLabel: "₹1,499",
    category: "Marketing",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
    ...courseDetails,
  },
  {
    id: 4,
    title: "Business Analytics Fundamentals",
    instructor: "David Miller",
    instructorAvatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    rating: 4.9,
    reviewsCount: 1280,
    price: 2499,
    priceLabel: "₹2,499",
    category: "Business",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
    ...courseDetails,
  },
  {
    id: 5,
    title: "Python for Data Science",
    instructor: "Noah Anderson",
    rating: 4.8,
    reviewsCount: 1164,
    price: 3999,
    priceLabel: "₹3,999",
    category: "Development",
    image:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80",
    ...courseDetails,
  },
  {
    id: 6,
    title: "Graphic Design from Scratch",
    instructor: "Ava Martinez",
    rating: 4.6,
    reviewsCount: 980,
    price: 1999,
    priceLabel: "₹1,999",
    category: "Design",
    image:
      "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=900&q=80",
    ...courseDetails,
  },
  {
    id: 7,
    title: "Cloud Computing Essentials",
    instructor: "Ethan Clark",
    rating: 4.7,
    reviewsCount: 840,
    price: 4999,
    priceLabel: "₹4,999",
    category: "IT & Software",
    image:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80",
    ...courseDetails,
  },
  {
    id: 8,
    title: "Professional English Communication",
    instructor: "Mia Thompson",
    rating: 4.8,
    reviewsCount: 720,
    price: 1499,
    priceLabel: "₹1,499",
    category: "Languages",
    image:
      "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80",
    ...courseDetails,
  },
];

export const popularCourses = courses.slice(0, 4);
