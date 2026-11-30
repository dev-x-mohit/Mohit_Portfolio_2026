import { ImageResponse } from 'next/og';

export const alt = 'About Mohit Lakhara — Full Stack & UI/UX Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Generated typographic OG image for /about (zero photos).
 */
export default function AboutOpenGraphImage() {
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
          background: 'linear-gradient(135deg, #0a0e29 0%, #0c1233 48%, #151a4a 100%)',
          color: '#f2f0ff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            fontSize: '20px',
            letterSpacing: '0.16em',
            color: '#ffa287',
          }}
        >
          <span>00 — ABOUT</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ fontSize: '76px', fontWeight: 800, lineHeight: 1.02 }}>
            Engineer by craft,
          </div>
          <div
            style={{
              fontSize: '76px',
              fontWeight: 800,
              lineHeight: 1.02,
              color: '#ffa287',
            }}
          >
            builder by habit.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '22px',
            color: 'rgba(214, 216, 245, 0.72)',
          }}
        >
          <span>MOHIT LAKHARA · JAIPUR</span>
          <span style={{ color: '#7fb2ff' }}>OPEN TO WORK</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
