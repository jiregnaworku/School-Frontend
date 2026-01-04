import { useMemo, useState } from "react";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type FAQ = {
  id: string;
  category: string;
  question: string;
  answer: string;
};

type Category = {
  id: string;
  name: string;
  icon: string;
};

/* -------------------------------------------------------------------------- */
/* Data                                                                       */
/* -------------------------------------------------------------------------- */

const CATEGORIES: Category[] = [
  { id: "all", name: "All Topics", icon: "📚" },
  { id: "getting-started", name: "Getting Started", icon: "🚀" },
  { id: "students", name: "Students", icon: "🎓" },
  { id: "teachers", name: "Teachers", icon: "👨‍🏫" },
  { id: "attendance", name: "Attendance", icon: "📋" },
  { id: "reports", name: "Reports", icon: "📊" },
  { id: "settings", name: "Settings", icon: "⚙️" },
  { id: "admin", name: "Admin", icon: "👑" },
];

const FAQS: FAQ[] = [
  {
    id: "1",
    category: "getting-started",
    question: "How do I log in to the system?",
    answer: "Use your assigned credentials on the login page. If you've forgotten your password, contact your system administrator for a reset.",
  },
  {
    id: "2",
    category: "getting-started",
    question: "What are the different user roles?",
    answer: "The system has three main roles: Admin (full access), Teacher (student and class management), and Staff (limited administrative tasks).",
  },
  {
    id: "3",
    category: "students",
    question: "How do I register a new student?",
    answer: "Navigate to Students > Register New Student. Complete the multi-step form including personal details, guardian information, and class assignment. All required fields must be filled before submission.",
  },
  {
    id: "4",
    category: "students",
    question: "Can I edit student information after registration?",
    answer: "Yes, go to the Students list, find the student, and click Edit. Changes are saved immediately and reflected across all modules.",
  },
  {
    id: "5",
    category: "students",
    question: "How do I search for a specific student?",
    answer: "Use the search bar in the Students section. You can search by name, student ID, or class. Results update in real-time as you type.",
  },
  {
    id: "6",
    category: "students",
    question: "What happens if I delete a student record?",
    answer: "Deleting a student removes their record permanently. This action cannot be undone. Consider archiving students instead if you need to maintain historical data.",
  },
  {
    id: "7",
    category: "teachers",
    question: "How do I add a new teacher?",
    answer: "Go to Teachers > Add New Teacher. Fill in personal details, qualifications, and assigned subjects. A unique staff ID is generated automatically.",
  },
  {
    id: "8",
    category: "teachers",
    question: "Can teachers access student records?",
    answer: "Teachers can view students in their assigned classes. They cannot modify student personal information but can update grades and attendance.",
  },
  {
    id: "9",
    category: "teachers",
    question: "How do I assign subjects to a teacher?",
    answer: "Edit the teacher's profile and select subjects from the available list. Teachers can be assigned multiple subjects across different classes.",
  },
  {
    id: "10",
    category: "attendance",
    question: "How do I mark daily attendance?",
    answer: "Navigate to Attendance, select the date and class, then mark each student as present or absent. Save the record when complete. You can edit attendance for past dates if needed.",
  },
  {
    id: "11",
    category: "attendance",
    question: "Can I view attendance history?",
    answer: "Yes, use the date picker and class filter to view historical attendance records. You can also generate attendance reports for specific date ranges.",
  },
  {
    id: "12",
    category: "attendance",
    question: "What if I marked attendance incorrectly?",
    answer: "You can edit attendance records by selecting the date and class, then updating the status. Changes are logged for audit purposes.",
  },
  {
    id: "13",
    category: "reports",
    question: "What types of reports can I generate?",
    answer: "The system supports attendance reports, student lists, teacher schedules, and academic performance summaries. Reports can be exported as PDF or Excel.",
  },
  {
    id: "14",
    category: "reports",
    question: "How do I export data?",
    answer: "Most list views have an Export button. Select your preferred format (PDF/Excel) and the data will download automatically.",
  },
  {
    id: "15",
    category: "settings",
    question: "Who can access system settings?",
    answer: "Only users with Admin role can access and modify system settings. This includes academic year configuration, grading systems, and user permissions.",
  },
  {
    id: "16",
    category: "settings",
    question: "How do I change the academic year?",
    answer: "Go to Settings > Academic Year. You can create new academic years, set start/end dates, and activate the current year. Only one year can be active at a time.",
  },
  {
    id: "17",
    category: "settings",
    question: "Can I customize the grading system?",
    answer: "Yes, in Settings > Grading System, you can define grade ranges, letter grades, and GPA scales according to your school's policy.",
  },
  {
    id: "18",
    category: "admin",
    question: "How do I manage user permissions?",
    answer: "As an admin, go to Settings > User Management to assign roles and permissions. You can create new admin accounts, modify teacher access, and control who can view or edit specific modules.",
  },
  {
    id: "19",
    category: "admin",
    question: "How do I view system analytics?",
    answer: "The admin dashboard displays key metrics including total students, active teachers, and daily attendance rates. For detailed analytics, navigate to Reports section.",
  },
  {
    id: "20",
    category: "admin",
    question: "Can I bulk import student data?",
    answer: "Yes, go to Students > Import and upload a CSV file with student information. The system will validate the data and show any errors before importing.",
  },
  {
    id: "21",
    category: "admin",
    question: "How do I backup school data?",
    answer: "Navigate to Settings > Data Management > Backup. You can schedule automatic backups or create manual backups. All backups are encrypted and stored securely.",
  },
  {
    id: "22",
    category: "admin",
    question: "What are Quick Actions on the dashboard?",
    answer: "Quick Actions provide shortcuts to frequently used features like creating students, marking attendance, and publishing notices. Click any action to jump directly to that function.",
  },
];

/* -------------------------------------------------------------------------- */
/* Page Component                                                             */
/* -------------------------------------------------------------------------- */

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const filteredFAQs = useMemo(() => {
    const q = query.trim().toLowerCase();
    let items = FAQS;

    if (activeCategory !== "all") {
      items = items.filter((faq) => faq.category === activeCategory);
    }

    if (q) {
      items = items.filter(
        (faq) =>
          faq.question.toLowerCase().includes(q) ||
          faq.answer.toLowerCase().includes(q)
      );
    }

    return items;
  }, [query, activeCategory]);

  return (
    <section className="min-h-screen bg-gradient-to-br from-indigo-50/30 via-white to-indigo-50/20">
      <div className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* ------------------------------------------------------------------ */}
      {/* Header                                                             */}
      {/* ------------------------------------------------------------------ */}

      <header className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-5xl font-bold tracking-tight text-indigo-700">
          How can we help you?
        </h1>
        <p className="text-lg text-indigo-500">
          Find answers to common questions about the school management system
        </p>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Search                                                             */}
      {/* ------------------------------------------------------------------ */}

      <div className="mt-12 max-w-2xl mx-auto">
        <label htmlFor="help-search" className="sr-only">
          Search help topics
        </label>

        <div className="relative">
          <input
            id="help-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for answers..."
            className="
              w-full rounded-full
              bg-white
              px-6 py-4 pl-12
              text-base text-indigo-700
              placeholder:text-indigo-300
              shadow-lg
              border border-indigo-100
              transition
              focus:outline-none
              focus:ring-2 focus:ring-indigo-300
              focus:border-transparent
            "
          />
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Categories                                                         */}
      {/* ------------------------------------------------------------------ */}

      <div className="mt-12 flex flex-wrap justify-center gap-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`
              px-5 py-2.5 rounded-full text-sm font-medium
              transition-all duration-200
              ${
                activeCategory === cat.id
                  ? "bg-indigo-600 text-white shadow-lg scale-105"
                  : "bg-white text-indigo-600 hover:bg-indigo-50 border border-indigo-200"
              }
            `}
          >
            <span className="mr-2">{cat.icon}</span>
            {cat.name}
          </button>
        ))}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* FAQs                                                               */}
      {/* ------------------------------------------------------------------ */}

      <div className="mt-16 max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-indigo-100 divide-y divide-indigo-50">
          {filteredFAQs.map((faq) => {
            const isOpen = openId === faq.id;

            return (
              <article key={faq.id} className="">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full px-8 py-6 text-left flex items-start justify-between gap-4 bg-white transition-colors"
                >
                  <h3 className="text-base font-medium text-indigo-900 pr-4">
                    {faq.question}
                  </h3>

                  <svg
                    className={`w-5 h-5 text-indigo-400 flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    isOpen ? "max-h-96" : "max-h-0"
                  }`}
                >
                  <div className="px-8 pb-6 text-indigo-600 leading-relaxed">
                    {faq.answer}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Empty State                                                        */}
      {/* ------------------------------------------------------------------ */}

      {filteredFAQs.length === 0 && (
        <div className="mt-16 text-center">
          <p className="text-lg text-indigo-400">No results found</p>
          <p className="text-sm text-indigo-300 mt-2">
            Try adjusting your search or browse all topics
          </p>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Support                                                            */}
      {/* ------------------------------------------------------------------ */}

      <footer className="mt-20 text-center">
        <div className="inline-block bg-white rounded-2xl shadow-lg border border-indigo-100 px-10 py-8">
          <h4 className="text-xl font-semibold text-indigo-700">
            Still need help?
          </h4>
          <p className="mt-3 text-indigo-600">
            Contact our support team at{" "}
            <a
              href="mailto:support@yamschool.local"
              className="font-semibold text-indigo-700 hover:text-indigo-800 underline"
            >
              support@yamschool.local
            </a>
          </p>
        </div>
      </footer>
      </div>
    </section>
  );
}
