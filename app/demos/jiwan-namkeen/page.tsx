import type { Metadata } from 'next';
import JiwanNamkeenDemo from './JiwanNamkeenDemo';

export const metadata: Metadata = {
  title: 'Jiwan Namkeen — Since 1920 | Barmer Heritage Hing Namkeen & D2C Store',
  description:
    'Interactive D2C storefront concept preview for Jiwan Food / Jiwan Namkeen (Jiwan Mishthan Bhandar), Barmer, Rajasthan — Est. 1920.',
};

export default function JiwanNamkeenPage() {
  return <JiwanNamkeenDemo />;
}
