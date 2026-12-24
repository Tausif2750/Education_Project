import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  Code2,
  Globe,
  Laptop,
  Palette,
  Search,
  ShieldCheck,
  Star,
  TrendingUp,
  UserRoundCheck,
  Users,
  Video,
  Zap,
  Quote,
} from "lucide-react";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import CourseCard from "../components/courses/CourseCard";
import { getCourseList } from "../services/api";

const categories = [
  {
    title: "Development",
    courses: "320 Courses",
    icon: Code2,
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Business",
    courses: "185 Courses",
    icon: BriefcaseBusiness,
    color: "bg-indigo-50 text-indigo-700",
  },
  {
    title: "Design",
    courses: "140 Courses",
    icon: Palette,
    color: "bg-violet-50 text-violet-700",
  },
  {
    title: "Marketing",
    courses: "210 Courses",
    icon: TrendingUp,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "IT & Software",
    courses: "260 Courses",
    icon: Laptop,
    color: "bg-cyan-50 text-cyan-700",
  },
  {
    title: "Languages",
    courses: "95 Courses",
    icon: Globe,
    color: "bg-amber-50 text-amber-700",
  },
];

const benefits = [
  {
    title: "Expert-led learning",
    text: "Learn from experienced professionals and proven industry experts.",
    icon: Award,
  },
  {
    title: "Flexible courses",
    text: "Study at your pace with lifetime access to every enrolled course.",
    icon: Zap,
  },
  {
    title: "Certificates",
    text: "Earn recognized completion certificates and showcase new skills.",
    icon: ShieldCheck,
  },
];

const instructors = [
  {
    name: "Sarah Johnson",
    role: "Web Development",
    courses: 18,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=500&q=80",
  },
  {
    name: "Michael Chen",
    role: "UI/UX & Product Design",
    courses: 12,
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80",
  },
  {
    name: "Emma Williams",
    role: "Digital Marketing",
    courses: 15,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80",
  },
  {
    name: "David Miller",
    role: "Business & Analytics",
    courses: 10,
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80",
  },
];

const testimonials = [
  {
    quote:
      "EduManage helped me move into a new career with practical lessons and clear, structured guidance.",
    name: "Olivia Brown",
    role: "Frontend Developer",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
  },
  {
    quote:
      "The courses are engaging, accessible, and taught by people who understand real industry needs.",
    name: "James Wilson",
    role: "Marketing Specialist",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
  },
  {
    quote:
      "I can learn on my schedule and immediately apply each lesson to my work and personal projects.",
    name: "Sophia Davis",
    role: "Product Designer",
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose a course",
    text: "Explore subjects and find the right learning path for your goals.",
    icon: Search,
  },
  {
    number: "02",
    title: "Learn at your pace",
    text: "Watch lessons, complete exercises, and review materials anytime.",
    icon: Video,
  },
  {
    number: "03",
    title: "Earn your certificate",
    text: "Complete your course and prove your new skills with confidence.",
    icon: Award,
  },
];

const stats = [
  { value: "25K+", label: "Active Students", icon: Users },
  { value: "1,200+", label: "Expert Courses", icon: BookOpen },
  { value: "150+", label: "Top Instructors", icon: UserRoundCheck },
  { value: "92%", label: "Completion Rate", icon: TrendingUp },
];

function HomePage() {
  const [search, setSearch] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [popularCourses, setPopularCourses] = useState([]);

  useEffect(() => {
    let active = true;
    getCourseList()
      .then((items) => { if (active) setPopularCourses(items.slice(0, 4)); })
      .catch((error) => console.error("Unable to load featured courses:", error));
    return () => { active = false; };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
  };

  const handleSubscribe = (event) => {
    event.preventDefault();
    setSubscribed(true);
  };

  return (
    <div className="-mx-4 -my-10 sm:-mx-6 lg:-mx-8">
      <section className="overflow-hidden bg-gradient-to-br from-brand-50 via-white to-cyan-50 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-sm font-semibold text-brand-700 shadow-sm">
              <CheckCircle2 size={16} aria-hidden="true" />
              Trusted by 25,000+ learners
            </span>
            <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Learn Skills Today,
              <span className="block text-brand-600">
                Build Your Future Tomorrow.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Discover expert-led courses, develop practical skills, and learn
              confidently with one modern education platform.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg">
                Explore Courses
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button variant="secondary" size="lg">
                Meet Our Instructors
              </Button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -left-8 top-12 h-24 w-24 rounded-full bg-brand-200/60 blur-2xl" />
            <div className="relative rounded-[2rem] border border-white/80 bg-white p-3 shadow-[0_24px_70px_rgba(37,99,235,0.15)]">
              <div className="overflow-hidden rounded-[1.5rem] bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=85"
                  alt="Students collaborating during an online course"
                  className="h-[320px] w-full object-cover sm:h-[400px]"
                />
              </div>
              <Card className="absolute -bottom-6 left-4 right-4 flex items-center gap-4 p-4 sm:left-8 sm:right-auto sm:w-72">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                  <TrendingUp size={21} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Weekly progress
                  </p>
                  <p className="mt-1 font-bold text-slate-900">
                    7 lessons completed
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSearch}
          className="relative -mt-7 flex flex-col gap-3 rounded-[var(--radius-card)] border border-slate-200 bg-white p-3 shadow-card sm:flex-row sm:p-4"
        >
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={19}
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="What do you want to learn?"
              className="control h-12 pl-12"
              aria-label="Search courses"
            />
          </div>
          <Button type="submit" size="lg" className="sm:min-w-36">
            Search Courses
          </Button>
        </form>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
              Featured learning
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">
              Popular Courses
            </h2>
          </div>
          <a
            href="#courses"
            className="hidden items-center gap-2 text-sm font-bold text-brand-700 sm:flex"
          >
            View all courses <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div
          id="courses"
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {popularCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
              Explore subjects
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">
              Course Categories
            </h2>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {categories.map(({ title, courses, icon: Icon, color }) => (
              <a
                key={title}
                href={`/courses/category/${title.toLowerCase().replaceAll(" ", "-")}`}
                className="group card flex flex-col items-center p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand-200"
              >
                <span
                  className={`grid size-12 place-items-center rounded-xl ${color}`}
                >
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-slate-900">
                  {title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{courses}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85"
              alt="Student studying online"
              className="h-[420px] w-full rounded-[var(--radius-card)] object-cover shadow-card"
            />
            <Card className="absolute bottom-5 right-5 w-48 p-4">
              <div className="flex items-center gap-2 text-amber-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={15} className="fill-current" />
                ))}
              </div>
              <p className="mt-2 font-bold text-slate-900">
                4.9 learner rating
              </p>
            </Card>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
              Why choose us
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">
              A better way to achieve your learning goals
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              EduManage combines professional instruction, useful learning
              tools, and flexible study options for a complete educational
              experience.
            </p>
            <div className="mt-7 space-y-5">
              {benefits.map(({ title, text, icon: Icon }) => (
                <div key={title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-900 px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-300">
              Simple learning journey
            </p>
            <h2 className="mt-2 text-3xl font-bold text-white">How It Works</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map(({ number, title, text, icon: Icon }) => (
              <Card
                key={number}
                className="relative border-white/10 bg-white/5 p-6 text-white"
              >
                <span className="absolute right-5 top-4 text-4xl font-black text-white/5">
                  {number}
                </span>
                <span className="grid size-12 place-items-center rounded-xl bg-brand-600 text-white">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
            Learn from the best
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-950">
            Top Instructors
          </h2>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {instructors.map((instructor) => (
            <Card
              key={instructor.name}
              className="text-center transition-transform duration-300 hover:-translate-y-1"
            >
              <img
                src={instructor.image}
                alt={instructor.name}
                className="mx-auto size-28 rounded-full object-cover"
              />
              <h3 className="mt-4 font-bold text-slate-900">
                {instructor.name}
              </h3>
              <p className="mt-1 text-sm text-brand-700">{instructor.role}</p>
              <p className="mt-3 text-xs text-slate-500">
                {instructor.courses} courses
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600">
              Learner stories
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">
              What Our Students Say
            </h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="p-6">
                <Quote
                  size={28}
                  className="text-brand-200"
                  aria-hidden="true"
                />
                <p className="mt-4 min-h-24 leading-7 text-slate-600">
                  “{testimonial.quote}”
                </p>
                <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-5">
                  <img
                    src={testimonial.image}
                    alt=""
                    className="size-11 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-slate-500">{testimonial.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map(({ value, label, icon: Icon }) => (
            <Card key={label} className="text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon size={20} aria-hidden="true" />
              </span>
              <p className="mt-4 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                {value}
              </p>
              <p className="mt-1 text-sm text-slate-500">{label}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-brand-600 px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-12">
          <div className="absolute -right-16 -top-20 size-64 rounded-full border-[40px] border-white/5" />
          <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Get learning updates in your inbox
              </h2>
              <p className="mt-2 text-brand-100">
                New courses, learning guides, and special offers—delivered
                weekly.
              </p>
            </div>
            {subscribed ? (
              <div className="rounded-xl bg-white px-5 py-4 text-sm font-bold text-emerald-700 shadow-sm">
                Thank you for subscribing!
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col gap-2 sm:min-w-[420px] sm:flex-row"
              >
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  className="control h-12 border-white/20 sm:flex-1"
                  aria-label="Email address"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="lg"
                  className="shrink-0"
                >
                  Subscribe
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
