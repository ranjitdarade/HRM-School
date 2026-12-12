import React from 'react';
import { Hero } from '../Hero/Hero';
import { ProblemTransformation } from '../ProblemTransformation/ProblemTransformation';
import { CourseJourney } from '../CourseJourney/CourseJourney';
import { TypicalWeek } from '../TypicalWeek/TypicalWeek';
import { CourseBenefits } from '../CourseBenefits/CourseBenefits';
import { TrainersSection } from '../TrainersSection/TrainersSection';
import { StudentCommunity } from '../StudentCommunity/StudentCommunity';
import { StudentExperiences } from '../StudentExperiences/StudentExperiences';
import { FaqSection } from '../FaqSection/FaqSection';
import { FinalCta } from '../FinalCta/FinalCta';
import {
  CustomContentTemplate,
  FeatureCardsTemplate,
  ImageGalleryTemplate,
  StatisticsTemplate,
  TextImageTemplate,
  VideoTemplate,
} from './CustomTemplates';

/**
 * Reusable dynamic page builder that renders existing Quest Center landing
 * components and custom section templates in the exact admin-configured order.
 */
export function SectionRenderer({ section, settings, collections }) {
  if (!section) return null;

  switch (section.type) {
    case 'hero':
      return <Hero content={section.content} settings={settings} />;

    case 'problem_transformation':
      return (
        <ProblemTransformation content={section.content} settings={settings} />
      );

    case 'learning_journey':
      return <CourseJourney content={section.content} />;

    case 'learning_schedule':
      return (
        <TypicalWeek
          content={section.content}
          schedule={collections?.schedule}
          settings={settings}
        />
      );

    case 'course_benefits':
      return <CourseBenefits content={section.content} settings={settings} />;

    case 'trainers':
      return (
        <TrainersSection
          content={section.content}
          trainers={collections?.trainers}
        />
      );

    case 'student_community':
      return (
        <StudentCommunity
          content={section.content}
          items={collections?.communityItems}
          settings={settings}
        />
      );

    case 'testimonials':
      return (
        <StudentExperiences
          content={section.content}
          testimonials={collections?.testimonials}
        />
      );

    case 'faq':
      return (
        <FaqSection content={section.content} faqs={collections?.faqs} />
      );

    case 'cta_banner':
      return <FinalCta content={section.content} settings={settings} />;

    case 'text_image':
      return <TextImageTemplate section={section} settings={settings} />;

    case 'feature_cards':
    case 'benefits':
      return <FeatureCardsTemplate section={section} />;

    case 'statistics':
      return <StatisticsTemplate section={section} />;

    case 'video':
      return <VideoTemplate section={section} />;

    case 'image_gallery':
      return <ImageGalleryTemplate section={section} />;

    case 'custom_content':
    default:
      return <CustomContentTemplate section={section} settings={settings} />;
  }
}
