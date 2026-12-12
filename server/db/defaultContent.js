export const DEFAULT_WEBSITE_SETTINGS = {
  websiteName: 'The Quest Center',
  organizationName: 'Quest Center',
  pageName: 'HRM Course Landing Page',
  logoText: 'QUEST CENTER',
  logoImageUrl: '',
  faviconUrl: '',
  primaryColor: '#6222f2',
  secondaryColor: '#45aef8',
  defaultCtaText: 'Apply for Free Course',
  applicationFormUrl: 'APPLICATION_FORM_URL',
  contactEmail: '',
  contactPhone: '',
  contactLocation: '',
  socialLinks: [],
  footerDescription:
    'An NGO-led skill development initiative helping students and graduates build practical Human Resource Management skills at no course fee.',
  copyrightText: 'Quest Center. All rights reserved.',
  footerNote: 'Free Human Resource Management (HRM) Course — Course Fee: ₹0',
  seoTitle: 'Quest Center — Free Human Resource Management (HRM) Course',
  seoDescription:
    'Quest Center offers a completely free Human Resource Management (HRM) course for students and graduates to build practical HR, recruitment, and talent acquisition skills.',
  ogTitle: 'Quest Center — Free Human Resource Management (HRM) Course',
  ogDescription:
    'Build your career in HR. Learn Human Resource Management for free with Quest Center.',
  ogImageUrl: '',
  canonicalUrl: '',
};

export const DEFAULT_SECTIONS = [
  {
    id: 'hero',
    title: 'Hero Section',
    type: 'hero',
    status: 'published',
    displayOrder: 1,
    content: {
      highlightedHeading: 'Build Your Career in HR',
      mainHeading: 'Learn Human Resource Management for FREE.',
      description:
        'Want to start a career in Human Resources? Quest Center offers a completely FREE HRM course designed to help students and graduates develop practical HR knowledge, recruitment skills, talent acquisition expertise, and workplace confidence. Learn valuable professional skills and take your first step toward an HR career.',
      badges: [
        'NGO-Led Skill Development',
        '100% Free Course',
        'Career-Oriented Learning',
      ],
      primaryCtaText: 'Apply for Free Course',
      primaryCtaUrl: 'APPLICATION_FORM_URL',
      secondaryCtaText: 'Explore the Course',
      secondaryCtaUrl: '#course-overview',
      heroImageUrl: '',
      supportingImageUrl: '',
      backgroundColor: '#faf9fe',
      backgroundGradient:
        'linear-gradient(135deg, #fbfaff 0%, #f6f2fe 38%, #faf4fc 70%, #f3f7ff 100%)',
    },
  },
  {
    id: 'problem-transformation',
    title: 'HRM Career Problem & Transformation',
    type: 'problem_transformation',
    status: 'published',
    displayOrder: 2,
    content: {
      headingLine1: 'Your degree gives you knowledge.',
      headingLine2: 'Practical HR skills prepare you for the workplace.',
      description:
        "Many students graduate with theoretical knowledge but are unsure how HR works in a real organization. Recruitment, interviewing, onboarding, employee management, and HR operations require practical understanding. Quest Center's free HRM course helps students explore HR concepts and develop career-relevant knowledge.",
      ctaText: 'Apply for Free',
      ctaUrl: 'APPLICATION_FORM_URL',
      beforeLabel: 'Before HRM Training',
      beforeHeading: 'Graduate Profile',
      beforeSubheading: 'Academic Learning Stage',
      beforeImageUrl: '',
      beforeItems: [
        'Mostly theoretical knowledge.',
        'Limited practical HR exposure.',
        'Unsure about HR roles and responsibilities.',
        'Unclear how to apply knowledge in a workplace.',
      ],
      afterLabel: 'After Building HRM Skills',
      afterHeading: 'HR Workplace Readiness',
      afterSubheading: 'Quest Center Free HRM Course',
      afterImageUrl: '',
      afterItems: [
        'Understand core HR functions.',
        'Develop practical HR knowledge.',
        'Explore recruitment and employee-management processes.',
        'Gain clarity about HR career pathways.',
      ],
    },
  },
  {
    id: 'course-journey',
    title: 'HRM Learning Journey',
    type: 'learning_journey',
    status: 'published',
    displayOrder: 3,
    content: {
      headingLine1: 'Build the skills to understand how HR works.',
      headingLine2: 'Start preparing for your HR career journey.',
      subheading:
        "Here's what your learning journey could look like inside the Quest Center HRM course.",
      cards: [
        {
          id: 'understand-hr',
          icon: 'Building2',
          heading: 'Understand Human Resources',
          description:
            'Discover the fundamentals of HR, the employee lifecycle, organizational roles, and how Human Resources supports people and businesses. Build a strong foundation in understanding the workplace.',
          imageUrl: '',
        },
        {
          id: 'practical-skills',
          icon: 'Eye',
          heading: 'Develop Practical HR Skills',
          description:
            'Explore recruitment, candidate screening, interviewing, onboarding, employee communication, and essential HR processes. Understand how HR activities connect to real workplace needs.',
          imageUrl: '',
        },
        {
          id: 'career-path',
          icon: 'Compass',
          heading: 'Explore Your HR Career Path',
          description:
            'Learn about HR responsibilities and career pathways, build awareness of the skills employers value, and take a more informed next step toward a career in Human Resources.',
          imageUrl: '',
        },
      ],
    },
  },
  {
    id: 'typical-week',
    title: 'Typical Learning Week',
    type: 'learning_schedule',
    status: 'published',
    displayOrder: 4,
    content: {
      heading: "Here's your typical learning week inside the Quest HRM course",
      description:
        'Explore the fundamentals of Human Resources, recruitment, interviewing, employee management, HR operations, and career-focused learning activities designed to help students understand how HR works in a real organization.',
      defaultCtaText: 'Register',
      defaultCtaUrl: 'APPLICATION_FORM_URL',
    },
  },
  {
    id: 'course-benefits',
    title: 'Course Benefits & Learning Support',
    type: 'course_benefits',
    status: 'published',
    displayOrder: 5,
    content: {
      heading: 'Build practical HR knowledge. Explore your career opportunities.',
      description:
        "Go beyond classroom concepts and explore how Human Resources works in real organizations. Quest Center's HRM course is designed to help students develop career-relevant knowledge and understand essential HR functions.",
      ctaText: 'Apply for Free',
      ctaUrl: 'APPLICATION_FORM_URL',
      focusAreas: [
        'Talent Acquisition',
        'Candidate Screening',
        'Interviewing',
        'Onboarding',
        'Employee Relations',
        'HR Operations',
      ],
      cards: [
        {
          id: 'benefit-1',
          eyebrow: 'Core HR Capabilities',
          heading: 'Learn the skills behind modern HR',
          description:
            'Explore recruitment, candidate screening, interviewing, onboarding, employee communication, and the fundamentals of managing people in an organization.',
          imageUrl: '',
          visualType: 'collage',
          bullets: [
            'Recruitment & candidate evaluation workflows',
            'Structured interviewing & onboarding basics',
            'Workplace communication & people support',
          ],
        },
        {
          id: 'benefit-2',
          eyebrow: 'Accessible Education',
          heading: 'A valuable learning opportunity, offered for free',
          description:
            'Quest Center is offering this HRM learning opportunity to eligible students at no course fee. Build your understanding of Human Resources and explore a career path without the burden of course tuition.',
          imageUrl: '',
          visualType: 'free_access',
          highlightBadge: '₹0 Course Tuition for Eligible Students',
        },
        {
          id: 'benefit-3',
          eyebrow: 'Career Orientation',
          heading: 'Learn with a career-focused approach',
          description:
            'Understand how HR concepts connect to workplace responsibilities and explore the skills that matter when beginning a career in Human Resources.',
          imageUrl: '',
          visualType: 'roadmap',
        },
      ],
    },
  },
  {
    id: 'trainers',
    title: 'HR Experts / Trainers',
    type: 'trainers',
    status: 'published',
    displayOrder: 6,
    content: {
      heading: 'Learn from people who understand Human Resources',
      description:
        'Explore HR concepts and workplace practices through guidance from educators and professionals.',
    },
  },
  {
    id: 'student-community',
    title: 'Student Community',
    type: 'student_community',
    status: 'published',
    displayOrder: 7,
    content: {
      heading: 'Learn alongside a community of aspiring professionals',
      description:
        'Learning becomes more engaging when you can exchange ideas, explore concepts together, and connect with other students preparing for their careers.',
      supportingContent:
        'Explore a learning environment where students can build knowledge, share perspectives, and take steps toward professional growth.',
      ctaText: 'Apply for Free',
      ctaUrl: 'APPLICATION_FORM_URL',
    },
  },
  {
    id: 'student-experiences',
    title: 'Student Experiences & Testimonials',
    type: 'testimonials',
    status: 'published',
    displayOrder: 8,
    content: {
      heading: 'Student experiences that inspire the next step',
      description:
        "Discover how learners experience Quest's programs and develop their skills for career growth.",
    },
  },
  {
    id: 'faq',
    title: 'Frequently Asked Questions',
    type: 'faq',
    status: 'published',
    displayOrder: 9,
    content: {
      heading: 'Frequently Asked Questions',
    },
  },
  {
    id: 'final-cta',
    title: 'Final CTA / Application Section',
    type: 'cta_banner',
    status: 'published',
    displayOrder: 10,
    content: {
      heading: 'Your HR career journey starts here.',
      highlightedLine: 'Start learning Human Resources for free.',
      description:
        'Explore HR fundamentals, develop career-relevant knowledge, and take your next step toward understanding the world of Human Resources with Quest Center.',
      ctaText: 'Apply for Free',
      ctaUrl: 'APPLICATION_FORM_URL',
    },
  },
];

export const DEFAULT_TRAINERS = [
  {
    id: 'trainer-1',
    name: 'Trainer Profile 01',
    designation: 'HR Facilitator (To Be Confirmed)',
    experience: '',
    biography:
      'Editable placeholder for facilitator background, HR practice area, and teaching focus.',
    expertise: ['HR Fundamentals', 'Workplace Practice'],
    photoUrl: '',
    linkedinUrl: '',
    socialUrls: [],
    displayOrder: 1,
    isPublished: 1,
  },
  {
    id: 'trainer-2',
    name: 'Trainer Profile 02',
    designation: 'Talent Acquisition Mentor (To Be Confirmed)',
    experience: '',
    biography:
      'Editable placeholder for recruitment and interviewing facilitator details from Quest Center.',
    expertise: ['Recruitment', 'Interviewing'],
    photoUrl: '',
    linkedinUrl: '',
    socialUrls: [],
    displayOrder: 2,
    isPublished: 1,
  },
  {
    id: 'trainer-3',
    name: 'Trainer Profile 03',
    designation: 'People Operations Educator (To Be Confirmed)',
    experience: '',
    biography:
      'Editable placeholder for HR operations and workplace communication mentor details.',
    expertise: ['People Operations', 'Onboarding'],
    photoUrl: '',
    linkedinUrl: '',
    socialUrls: [],
    displayOrder: 3,
    isPublished: 1,
  },
  {
    id: 'trainer-4',
    name: 'Trainer Profile 04',
    designation: 'Career Readiness Guide (To Be Confirmed)',
    experience: '',
    biography:
      'Editable placeholder for career pathway guidance and student mentoring background.',
    expertise: ['Career Guidance', 'Skill Building'],
    photoUrl: '',
    linkedinUrl: '',
    socialUrls: [],
    displayOrder: 4,
    isPublished: 1,
  },
];

export const DEFAULT_TESTIMONIALS = [
  {
    id: 'experience-1',
    studentName: 'Learner Name (Pending Confirmation)',
    program: 'Quest Center HRM Cohort',
    quote:
      'Editable placeholder for a verified Quest Center learner reflection on building practical HR understanding and confidence.',
    careerInfo: '',
    photoUrl: '',
    displayOrder: 1,
    isPublished: 0,
  },
  {
    id: 'experience-2',
    studentName: 'Learner Name (Pending Confirmation)',
    program: 'Quest Center HRM Cohort',
    quote:
      'Editable placeholder for verified student feedback on learning recruitment, interviewing, and workplace communication skills.',
    careerInfo: '',
    photoUrl: '',
    displayOrder: 2,
    isPublished: 0,
  },
];

export const DEFAULT_SCHEDULE = [
  {
    id: 'monday',
    day: 'Mon',
    fullDay: 'Monday',
    category: 'HR Fundamentals',
    title: 'Discover the Role of HR in Modern Organizations',
    description: '',
    ctaText: 'Register',
    ctaUrl: 'APPLICATION_FORM_URL',
    displayOrder: 1,
    isPublished: 1,
  },
  {
    id: 'tuesday',
    day: 'Tue',
    fullDay: 'Tuesday',
    category: 'Recruitment',
    title: 'Understand the Recruitment and Hiring Process',
    description: '',
    ctaText: 'Register',
    ctaUrl: 'APPLICATION_FORM_URL',
    displayOrder: 2,
    isPublished: 1,
  },
  {
    id: 'wednesday',
    day: 'Wed',
    fullDay: 'Wednesday',
    category: 'Interviewing',
    title: 'Learn Candidate Screening and Interview Basics',
    description: '',
    ctaText: 'Register',
    ctaUrl: 'APPLICATION_FORM_URL',
    displayOrder: 3,
    isPublished: 1,
  },
  {
    id: 'thursday',
    day: 'Thu',
    fullDay: 'Thursday',
    category: 'Employee Lifecycle',
    title: 'Explore Onboarding and Employee Engagement',
    description: '',
    ctaText: 'Register',
    ctaUrl: 'APPLICATION_FORM_URL',
    displayOrder: 4,
    isPublished: 1,
  },
  {
    id: 'friday',
    day: 'Fri',
    fullDay: 'Friday',
    category: 'HR Operations',
    title: 'Understand HR Documentation and Workplace Processes',
    description: '',
    ctaText: 'Register',
    ctaUrl: 'APPLICATION_FORM_URL',
    displayOrder: 5,
    isPublished: 1,
  },
  {
    id: 'saturday',
    day: 'Sat',
    fullDay: 'Saturday',
    category: 'Practical Learning',
    title: 'Apply HR Concepts Through Case Studies and Activities',
    description: '',
    ctaText: 'Register',
    ctaUrl: 'APPLICATION_FORM_URL',
    displayOrder: 6,
    isPublished: 1,
  },
  {
    id: 'sunday',
    day: 'Sun',
    fullDay: 'Sunday',
    category: 'Career Exploration',
    title: 'Explore HR Career Roles and Prepare Your Next Step',
    description: '',
    ctaText: 'Register',
    ctaUrl: 'APPLICATION_FORM_URL',
    displayOrder: 7,
    isPublished: 1,
  },
];

export const DEFAULT_FAQS = [
  {
    id: 'what-is-course',
    question: 'What is the Quest Center HRM course?',
    answer:
      'It is a skill development program offered by Quest Center, an NGO-led initiative, designed to help students and graduates build practical Human Resource Management knowledge, recruitment skills, and workplace confidence.',
    displayOrder: 1,
    isPublished: 1,
  },
  {
    id: 'is-free',
    question: 'Is the HRM course free?',
    answer:
      'Yes. The Quest Center HRM course is offered at no course fee (₹0) to eligible students so learners can explore an HR career path without the burden of tuition.',
    displayOrder: 2,
    isPublished: 1,
  },
  {
    id: 'who-can-apply',
    question: 'Who can apply for the course?',
    answer:
      'The program is intended for students, fresh graduates, and young people interested in developing HR skills and exploring HR careers. [Specific batch eligibility criteria to be confirmed by Quest Center.]',
    displayOrder: 3,
    isPublished: 1,
  },
  {
    id: 'fresh-graduates',
    question: 'Is the course suitable for fresh graduates?',
    answer:
      'Yes. The learning approach is structured to help students and recent graduates connect theoretical concepts with practical HR functions and workplace expectations.',
    displayOrder: 4,
    isPublished: 1,
  },
  {
    id: 'what-will-i-learn',
    question: 'What will I learn during the course?',
    answer:
      'The curriculum focuses on HR fundamentals, recruitment, candidate screening, interviewing basics, onboarding, employee communication, and HR operations. [Final detailed syllabus to be confirmed by Quest Center.]',
    displayOrder: 5,
    isPublished: 1,
  },
  {
    id: 'course-duration',
    question: 'How long is the course?',
    answer:
      '[Course duration and weekly schedule to be confirmed by Quest Center — edit this answer from the FAQ Manager in the Admin Dashboard.]',
    displayOrder: 6,
    isPublished: 1,
  },
  {
    id: 'online-or-offline',
    question: 'Is the course online or offline?',
    answer:
      '[Delivery format (online, offline, or hybrid) and center location details to be confirmed by Quest Center — edit this answer from the FAQ Manager.]',
    displayOrder: 7,
    isPublished: 1,
  },
  {
    id: 'certificate',
    question: 'Will I receive a certificate?',
    answer:
      '[Certificate eligibility and completion criteria to be confirmed by Quest Center — edit this answer from the FAQ Manager.]',
    displayOrder: 8,
    isPublished: 1,
  },
  {
    id: 'job-guarantee',
    question: 'Does the course guarantee a job or placement?',
    answer:
      'No. Quest Center does not promise guaranteed employment or placement. The course is designed to build practical HR knowledge, career awareness, and confidence to help you prepare for your next step.',
    displayOrder: 9,
    isPublished: 1,
  },
  {
    id: 'how-to-apply',
    question: 'How can I apply?',
    answer:
      'Click any "Apply for Free" or "Register" button on this page to open the Quest Center course application form and submit your details.',
    displayOrder: 10,
    isPublished: 1,
  },
];

export const DEFAULT_COMMUNITY_ITEMS = [
  {
    id: 'peer-discussions',
    title: 'Peer Case Discussions',
    caption: 'Collaborative HR scenarios',
    imageUrl: '',
    tone: 'lavender',
    displayOrder: 1,
    isPublished: 1,
  },
  {
    id: 'group-workshops',
    title: 'Interactive Learning',
    caption: 'Explore concepts together',
    imageUrl: '',
    tone: 'blue',
    displayOrder: 2,
    isPublished: 1,
  },
  {
    id: 'shared-insights',
    title: 'Shared Perspectives',
    caption: 'Exchange ideas with peers',
    imageUrl: '',
    tone: 'pink',
    displayOrder: 3,
    isPublished: 1,
  },
  {
    id: 'career-prep',
    title: 'Career Readiness Space',
    caption: 'Grow alongside fellow students',
    imageUrl: '',
    tone: 'indigo',
    displayOrder: 4,
    isPublished: 1,
  },
];
