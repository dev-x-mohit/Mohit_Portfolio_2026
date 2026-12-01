import SectionReveal from '@/components/motion/SectionReveal';
import AboutPreviewClient from './AboutPreviewClient';

export default function AboutPreview() {
  return (
    <SectionReveal yOffset={12}>
      <AboutPreviewClient />
    </SectionReveal>
  );
}
