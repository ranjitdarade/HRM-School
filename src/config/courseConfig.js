/**
 * Central configuration for the Quest Center Free HRM Course landing page.
 * Update APPLICATION_FORM_URL or set VITE_APPLICATION_FORM_URL in .env to point
 * all "Apply for Free Course", "Apply for Free", and "Register" CTAs to the live application form.
 */
export const APPLICATION_FORM_URL =
  import.meta.env.VITE_APPLICATION_FORM_URL || 'APPLICATION_FORM_URL';

export const COURSE_OVERVIEW_SECTION_ID = 'course-overview';

/**
 * Illustrative weekly learning schedule for the HRM course.
 * Edit day labels, categories, or session titles here once the confirmed Quest syllabus is finalized.
 */
export const TYPICAL_WEEK_SCHEDULE = [
  {
    id: 'monday',
    day: 'Mon',
    fullDay: 'Monday',
    category: 'HR Fundamentals',
    title: 'Discover the Role of HR in Modern Organizations',
  },
  {
    id: 'tuesday',
    day: 'Tue',
    fullDay: 'Tuesday',
    category: 'Recruitment',
    title: 'Understand the Recruitment and Hiring Process',
  },
  {
    id: 'wednesday',
    day: 'Wed',
    fullDay: 'Wednesday',
    category: 'Interviewing',
    title: 'Learn Candidate Screening and Interview Basics',
  },
  {
    id: 'thursday',
    day: 'Thu',
    fullDay: 'Thursday',
    category: 'Employee Lifecycle',
    title: 'Explore Onboarding and Employee Engagement',
  },
  {
    id: 'friday',
    day: 'Fri',
    fullDay: 'Friday',
    category: 'HR Operations',
    title: 'Understand HR Documentation and Workplace Processes',
  },
  {
    id: 'saturday',
    day: 'Sat',
    fullDay: 'Saturday',
    category: 'Practical Learning',
    title: 'Apply HR Concepts Through Case Studies and Activities',
  },
  {
    id: 'sunday',
    day: 'Sun',
    fullDay: 'Sunday',
    category: 'Career Exploration',
    title: 'Explore HR Career Roles and Prepare Your Next Step',
  },
];

/**
 * Section 6: Editable HR Experts / Trainers placeholders.
 * Replace imageUrl, name, designation, and bio once Quest Center confirms the trainers.
 */
export const TRAINER_PROFILES = [
  {
    id: 'trainer-1',
    name: 'Trainer Profile 01',
    designation: 'HR Facilitator (To Be Confirmed)',
    description:
      'Editable placeholder for facilitator background, HR practice area, and teaching focus.',
    imageUrl: '',
  },
  {
    id: 'trainer-2',
    name: 'Trainer Profile 02',
    designation: 'Talent Acquisition Mentor (To Be Confirmed)',
    description:
      'Editable placeholder for recruitment and interviewing facilitator details from Quest Center.',
    imageUrl: '',
  },
  {
    id: 'trainer-3',
    name: 'Trainer Profile 03',
    designation: 'People Operations Educator (To Be Confirmed)',
    description:
      'Editable placeholder for HR operations and workplace communication mentor details.',
    imageUrl: '',
  },
  {
    id: 'trainer-4',
    name: 'Trainer Profile 04',
    designation: 'Career Readiness Guide (To Be Confirmed)',
    description:
      'Editable placeholder for career pathway guidance and student mentoring background.',
    imageUrl: '',
  },
];

/**
 * Section 8: Verified Program Statistics (leave empty until Quest Center supplies verified figures).
 * Example entry when confirmed: { label: 'Course Tuition Fee', value: '₹0' }
 */
export const VERIFIED_PROGRAM_STATS = [];

/**
 * Section 8: Editable Student Experience / Testimonial placeholders.
 * Replace with verified learner quotes, names, cohorts, and photos once supplied by Quest Center.
 */
export const TESTIMONIAL_PLACEHOLDERS = [
  {
    id: 'experience-1',
    slotLabel: 'Learner Experience Slot 01',
    quote:
      'Editable placeholder for a verified Quest Center learner reflection on building practical HR understanding and confidence.',
    studentName: 'Learner Name (Pending Confirmation)',
    programInfo: 'Quest Center HRM Cohort',
    avatarUrl: '',
  },
  {
    id: 'experience-2',
    slotLabel: 'Learner Experience Slot 02',
    quote:
      'Editable placeholder for verified student feedback on learning recruitment, interviewing, and workplace communication skills.',
    studentName: 'Learner Name (Pending Confirmation)',
    programInfo: 'Quest Center HRM Cohort',
    avatarUrl: '',
  },
  {
    id: 'experience-3',
    slotLabel: 'Learner Experience Slot 03',
    quote:
      'Editable placeholder for a verified graduate perspective on exploring Human Resources career pathways through Quest Center.',
    studentName: 'Learner Name (Pending Confirmation)',
    programInfo: 'Quest Center HRM Cohort',
    avatarUrl: '',
  },
  {
    id: 'experience-4',
    slotLabel: 'Learner Experience Slot 04',
    quote:
      'Editable placeholder for verified participant feedback once Quest Center provides approved learner stories.',
    studentName: 'Learner Name (Pending Confirmation)',
    programInfo: 'Quest Center HRM Cohort',
    avatarUrl: '',
  },
];

/**
 * Section 9: Editable Frequently Asked Questions.
 * Items marked as pending confirmation should be updated with official Quest Center program details.
 */
export const FAQ_ITEMS = [
  {
    id: 'what-is-course',
    question: 'What is the Quest Center HRM course?',
    answer:
      'It is a skill development program offered by Quest Center, an NGO-led initiative, designed to help students and graduates build practical Human Resource Management knowledge, recruitment skills, and workplace confidence.',
  },
  {
    id: 'is-free',
    question: 'Is the HRM course free?',
    answer:
      'Yes. The Quest Center HRM course is offered at no course fee (₹0) to eligible students so learners can explore an HR career path without the burden of tuition.',
  },
  {
    id: 'who-can-apply',
    question: 'Who can apply for the course?',
    answer:
      'The program is intended for students, fresh graduates, and young people interested in developing HR skills and exploring HR careers. [Specific batch eligibility criteria to be confirmed by Quest Center.]',
  },
  {
    id: 'fresh-graduates',
    question: 'Is the course suitable for fresh graduates?',
    answer:
      'Yes. The learning approach is structured to help students and recent graduates connect theoretical concepts with practical HR functions and workplace expectations.',
  },
  {
    id: 'what-will-i-learn',
    question: 'What will I learn during the course?',
    answer:
      'The curriculum focuses on HR fundamentals, recruitment, candidate screening, interviewing basics, onboarding, employee communication, and HR operations. [Final detailed syllabus to be confirmed by Quest Center.]',
  },
  {
    id: 'course-duration',
    question: 'How long is the course?',
    answer:
      '[Course duration and weekly schedule to be confirmed by Quest Center — update this answer in src/config/courseConfig.js once finalized.]',
  },
  {
    id: 'online-or-offline',
    question: 'Is the course online or offline?',
    answer:
      '[Delivery format (online, offline, or hybrid) and center location details to be confirmed by Quest Center — update this answer in src/config/courseConfig.js.]',
  },
  {
    id: 'certificate',
    question: 'Will I receive a certificate?',
    answer:
      '[Certificate eligibility and completion criteria to be confirmed by Quest Center — update this answer in src/config/courseConfig.js.]',
  },
  {
    id: 'job-guarantee',
    question: 'Does the course guarantee a job or placement?',
    answer:
      'No. Quest Center does not promise guaranteed employment or placement. The course is designed to build practical HR knowledge, career awareness, and confidence to help you prepare for your next step.',
  },
  {
    id: 'how-to-apply',
    question: 'How can I apply?',
    answer:
      'Click any "Apply for Free" or "Register" button on this page to open the Quest Center course application form and submit your details.',
  },
];

/**
 * Section 11: Footer configuration.
 * Add verified contactEmail or socialLinks only when officially confirmed by Quest Center.
 */
export const FOOTER_CONFIG = {
  organizationDescription:
    'An NGO-led skill development initiative helping students and graduates build practical Human Resource Management skills at no course fee.',
  contactEmail: '',
  contactLocation: '',
  socialLinks: [],
};
