import SectionReveal from '@/components/motion/SectionReveal';
import LetsBuildClient from './LetsBuildClient';

export default function LetsBuild() {
  return (
    <SectionReveal yOffset={12}>
      <LetsBuildClient />
    </SectionReveal>
  );
}
