import { ImageResponse } from 'next/og';

export const alt = 'Mohit Lakhara — Full Stack & UI/UX Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Generated 1200x630 Cosmic Luxury OpenGraph image for the root portfolio.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #090D22 0%, #151B3B 55%, #1E2552 100%)',
          color: '#EAE9FF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            fontSize: '20px',
            letterSpacing: '0.18em',
            color: '#FFAA91',
          }}
        >
          <span>FULL STACK &amp; UI/UX ENGINEER</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ fontSize: '78px', fontWeight: 700, lineHeight: 1.04 }}>
            Mohit Lakhara
          </div>
          <div
            style={{
              fontSize: '36px',
              fontWeight: 500,
              lineHeight: 1.25,
              color: '#91C9FF',
            }}
          >
            Production SaaS, AI tools &amp; kinetic web interfaces.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '22px',
            color: '#A0A8C8',
          }}
        >
          <span>mohitlakhara.vercel.app · Jaipur</span>
          <span style={{ color: '#C9B9FF' }}>Next.js · TypeScript · PostgreSQL</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
