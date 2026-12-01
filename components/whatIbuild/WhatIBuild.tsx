import SectionReveal from '@/components/motion/SectionReveal';
import WhatIBuildClient from './WhatIBuildClient';

export default function WhatIBuild() {
  return (
    <SectionReveal yOffset={12}>
      <WhatIBuildClient />
    </SectionReveal>
  );
}
