function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function linkifyLine(escaped: string): string {
  return escaped.replace(
    /(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g,
    '<a href="$1" style="color:#4f46e5;text-decoration:underline;font-weight:500;" target="_blank" rel="noopener noreferrer">$1</a>'
  );
}

function formatBodyBlocks(bodyText: string): string {
  const blocks = bodyText.trim().split(/\n{2,}/);
  return blocks
    .map((block) => {
      const lines = block.split('\n').map((l) => l.trimEnd());
      const isList = lines.every((l) => /^(\d+\.|-|\*)\s+/.test(l.trim()));

      if (isList) {
        const items = lines
          .map((l) => {
            const clean = l.trim().replace(/^(\d+\.|-|\*)\s+/, '');
            return `<li style="margin:0 0 6px 0;color:#334155;">${linkifyLine(escapeHtml(clean))}</li>`;
          })
          .join('');
        return `<ul style="margin:0 0 16px 0;padding-left:20px;line-height:1.6;">${items}</ul>`;
      }

      const formattedLines = lines
        .map((l) => {
          const esc = escapeHtml(l);
          // Bold short section headings like "What I spotted:" or "Why work with me?"
          if (/^(What I spotted|Why work with me|How I can help|Next step)[:?]?$/i.test(l.trim())) {
            return `<strong style="color:#0f172a;font-size:14px;display:inline-block;margin-top:4px;">${esc}</strong>`;
          }
          return linkifyLine(esc);
        })
        .join('<br />');

      return `<p style="margin:0 0 14px 0;color:#334155;line-height:1.65;">${formattedLines}</p>`;
    })
    .join('');
}

export function renderColdOutreachHtml(input: {
  bodyText: string;
  trackingPixelUrl?: string;
}): string {
  const bodyHtml = formatBodyBlocks(input.bodyText);
  const pixel = input.trackingPixelUrl
    ? `<img src="${input.trackingPixelUrl}" width="1" height="1" alt="" style="display:none;width:1px;height:1px;border:0;" />`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:24px 12px;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;color:#1e293b;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="height:4px;background-color:#4f46e5;font-size:0;line-height:0;">&nbsp;</td>
    </tr>
    <tr>
      <td style="padding:28px 28px 16px 28px;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px 24px 28px;border-top:1px solid #f1f5f9;background-color:#f8fafc;">
        <p style="margin:0 0 4px 0;font-size:14px;font-weight:700;color:#0f172a;">Mohit Lakhara</p>
        <p style="margin:0 0 10px 0;font-size:12px;color:#64748b;">Full Stack Developer (Next.js, React, Node.js) · Jaipur, Rajasthan</p>
        <p style="margin:0;font-size:12px;line-height:1.6;">
          <a href="https://mohitlakhara.vercel.app" style="color:#4f46e5;text-decoration:none;font-weight:600;">Portfolio</a>
          &nbsp;&middot;&nbsp;
          <a href="https://mohitlakhara.vercel.app/projects" style="color:#4f46e5;text-decoration:none;font-weight:600;">Projects</a>
          &nbsp;&middot;&nbsp;
          <a href="https://linkedin.com/in/dev-x-mohit" style="color:#4f46e5;text-decoration:none;font-weight:600;">LinkedIn</a>
          &nbsp;&middot;&nbsp;
          <a href="https://github.com/dev-x-mohit" style="color:#4f46e5;text-decoration:none;font-weight:600;">GitHub</a>
          &nbsp;&middot;&nbsp;
          <a href="https://mohitlakhara.vercel.app/contact" style="color:#4f46e5;text-decoration:none;font-weight:600;">Contact</a>
        </p>
      </td>
    </tr>
  </table>
  ${pixel}
</body>
</html>`;
}
