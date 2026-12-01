import SectionReveal from '@/components/motion/SectionReveal';
import FeaturedProjectsClient from './FeaturedProjectsClient';

export default function FeaturedProjects() {
  return (
    <SectionReveal yOffset={12}>
      <FeaturedProjectsClient />
    </SectionReveal>
  );
}
