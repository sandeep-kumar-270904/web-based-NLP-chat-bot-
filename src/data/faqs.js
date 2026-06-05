const FAQ_DATA = [
  {
    question: "When is the last date to pay fees?",
    answer: "The last date to pay fees is 15th October 2025.",
    keywords: ["fees", "payment", "deadline", "fee"]
  },
  {
    question: "How to apply for scholarship?",
    answer: "You can apply for scholarships via the student portal under the 'Scholarships' tab.",
    keywords: ["scholarship", "apply", "application"]
  },
  {
    question: "What is tomorrow's timetable?",
    answer: "Tomorrow's timetable is available in the Timetable section of the student portal.",
    keywords: ["timetable", "schedule", "classes", "time table"]
  },
  {
    question: "How to register as a new student?",
    answer: "New students can register through the admissions portal with their enrollment number and personal details.",
    keywords: ["registration", "new student", "admission", "register", "enroll"]
  },
  {
    question: "Where can I find circulars?",
    answer: "All circulars are available in the Circulars section or can be downloaded as PDFs from the portal.",
    keywords: ["circulars", "notices", "pdf", "notice"]
  },
  {
    question: "How to request leave?",
    answer: "Students can request leave via the Student Portal → Attendance → Leave Request.",
    keywords: ["leave", "request", "absence", "absent"]
  },
  {
    question: "How to join clubs or student organizations?",
    answer: "Club registration is open at the start of each semester. Check the Events/Clubs section for details.",
    keywords: ["clubs", "organization", "student activities", "join"]
  },
  {
    question: "Where can I get study materials?",
    answer: "Study materials are uploaded under the Departments section → Resources tab.",
    keywords: ["study materials", "notes", "resources", "material"]
  },
  {
    question: "How to access the library online?",
    answer: "The digital library can be accessed via the Library section on the portal using your student ID credentials.",
    keywords: ["library", "digital library", "books", "online access"]
  },
  {
    question: "What is the hostel fee?",
    answer: "Hostel fee varies by room type. Single AC: ₹60,000/year, Double Non-AC: ₹35,000/year. Contact hostel office for current rates.",
    keywords: ["hostel", "accommodation", "hostel fee", "stay"]
  },
  {
    question: "What are the college timings?",
    answer: "College timings are 9:00 AM to 5:00 PM, Monday to Saturday.",
    keywords: ["timings", "hours", "schedule", "college time", "open"]
  },
  {
    question: "How to contact the principal?",
    answer: "You can contact the principal via email: principal@anits.edu.in or call +91-891-2841111.",
    keywords: ["principal", "contact", "office", "head"]
  },
  {
    question: "What is the procedure for mid-term admissions?",
    answer: "Mid-term joiners must contact the admissions office with all documents. They will be guided through enrollment, fee payment, and course registration.",
    keywords: ["mid-term", "admission", "enrollment", "lateral entry"]
  },
  {
    question: "What are the placement statistics?",
    answer: "ANITS has an excellent placement record with 90%+ placement rate. Top recruiters include TCS, Infosys, Wipro, Cognizant, and many more. Contact the Training & Placement cell for latest stats.",
    keywords: ["placement", "job", "recruit", "campus placement", "salary"]
  },
];

export default FAQ_DATA;

/**
 * Match a user query against the FAQ database.
 * Returns the answer string if found, or null if no match.
 */
export function matchFAQ(query) {
  const q = query.toLowerCase();
  for (const faq of FAQ_DATA) {
    const keywordMatch = faq.keywords.some(kw => q.includes(kw.toLowerCase()));
    const questionMatch = q.includes(faq.question.toLowerCase().slice(0, 12));
    if (keywordMatch || questionMatch) {
      return faq.answer;
    }
  }
  return null;
}
