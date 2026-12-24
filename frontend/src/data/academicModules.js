export const initialNotes = [
  {
    id: 1,
    title: "JavaScript Fundamentals.pdf",
    course: "Complete Web Development Bootcamp",
    uploadedBy: "Sarah Johnson",
    date: "2026-11-18",
    size: "1.2 MB",
  },
  {
    id: 2,
    title: "UI Design Principles.pdf",
    course: "UI/UX Design Masterclass",
    uploadedBy: "Michael Chen",
    date: "2026-11-20",
    size: "2.4 MB",
  },
  {
    id: 3,
    title: "Data Analysis Basics.pdf",
    course: "Python for Data Science",
    uploadedBy: "Sarah Johnson",
    date: "2026-11-21",
    size: "860 KB",
  },
];

export const initialAssignments = [
  {
    id: 1,
    title: "Build a Responsive Landing Page",
    course: "Complete Web Development Bootcamp",
    due: "2026-11-28",
    submissions: 18,
    status: "Open",
    marks: null,
  },
  {
    id: 2,
    title: "Create a Mobile Wireframe",
    course: "UI/UX Design Masterclass",
    due: "2026-11-30",
    submissions: 12,
    status: "Open",
    marks: null,
  },
  {
    id: 3,
    title: "Analyze a Sales Dataset",
    course: "Python for Data Science",
    due: "2026-12-03",
    submissions: 9,
    status: "Open",
    marks: null,
  },
];

export const initialAttendance = [
  {
    id: 1,
    student: "Olivia Brown",
    course: "Complete Web Development Bootcamp",
    present: 16,
    absent: 2,
    late: 1,
    percentage: 84,
  },
  {
    id: 2,
    student: "James Wilson",
    course: "Complete Web Development Bootcamp",
    present: 18,
    absent: 1,
    late: 0,
    percentage: 95,
  },
  {
    id: 3,
    student: "Sophia Davis",
    course: "UI/UX Design Masterclass",
    present: 14,
    absent: 3,
    late: 2,
    percentage: 74,
  },
  {
    id: 4,
    student: "Noah Carter",
    course: "Python for Data Science",
    present: 17,
    absent: 1,
    late: 1,
    percentage: 89,
  },
];

export const initialMarks = [
  {
    id: 1,
    assignment: "Build a Responsive Landing Page",
    course: "Complete Web Development Bootcamp",
    marks: 88,
    total: 100,
    grade: "A",
  },
  {
    id: 2,
    assignment: "Create a Mobile Wireframe",
    course: "UI/UX Design Masterclass",
    marks: 76,
    total: 100,
    grade: "B+",
  },
];
