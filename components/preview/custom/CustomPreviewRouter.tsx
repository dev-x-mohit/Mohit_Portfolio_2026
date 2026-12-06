'use client';

import React from 'react';
import SamplePreviewClient from '@/components/preview/SamplePreviewClient';
import TheMessyDoorPreview from '@/components/preview/custom/TheMessyDoorPreview';
import CafeLazyMojoPreview from '@/components/preview/custom/CafeLazyMojoPreview';
import TheMagnoliaPreview from '@/components/preview/custom/TheMagnoliaPreview';
import GranSaborPreview from '@/components/preview/custom/GranSaborPreview';
import KacobaPreview from '@/components/preview/custom/KacobaPreview';
import HolyGuacamoleJaipurPreview from '@/components/preview/custom/HolyGuacamoleJaipurPreview';

interface CustomPreviewRouterProps {
  businessName: string;
  niche: string;
  location: string;
  phone: string | null;
  slug: string;
}

export default function CustomPreviewRouter(props: CustomPreviewRouterProps) {
  switch (props.slug) {
    case 'themessydoorcafe':
      return <TheMessyDoorPreview {...props} />;
    case 'cafelazymojo':
      return <CafeLazyMojoPreview {...props} />;
    case 'themagnoliacoffeeinb':
      return <TheMagnoliaPreview {...props} />;
    case 'gransaborbistro':
      return <GranSaborPreview {...props} />;
    case 'kacobacafekacobacoff':
      return <KacobaPreview {...props} />;
    case 'holyguacamolejaipur':
      return <HolyGuacamoleJaipurPreview {...props} />;
    default:
      return <SamplePreviewClient {...props} />;
  }
}
