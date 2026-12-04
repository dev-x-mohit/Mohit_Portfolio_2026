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
    '<a href="$1" style="color:#1155cc;text-decoration:underline;" target="_blank" rel="noopener noreferrer">$1</a>'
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
            return `<li style="margin:0 0 4px 0;">${linkifyLine(escapeHtml(clean))}</li>`;
          })
          .join('');
        return `<ul style="margin:0 0 12px 0;padding-left:18px;line-height:1.5;">${items}</ul>`;
      }

      const formattedLines = lines
        .map((l) => {
          const esc = escapeHtml(l);
          if (/^(What I spotted|Why work with me|How I can help|Next step)[:?]?$/i.test(l.trim())) {
            return `<strong>${esc}</strong>`;
          }
          return linkifyLine(esc);
        })
        .join('<br />');

      return `<p style="margin:0 0 12px 0;line-height:1.5;">${formattedLines}</p>`;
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
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.5;color:#111827;">
  <div style="max-width:600px;margin:0;padding:0;">
    ${bodyHtml}
    <div style="margin-top:16px;padding-top:10px;border-top:1px solid #e5e7eb;font-size:12px;line-height:1.5;color:#4b5563;">
      <strong style="color:#111827;">Mohit Lakhara</strong> &mdash; Full Stack Developer &middot; Jaipur, India<br />
      <a href="https://mohitlakhara.vercel.app" style="color:#1155cc;text-decoration:underline;">Portfolio</a> &middot;
      <a href="https://mohitlakhara.vercel.app/projects" style="color:#1155cc;text-decoration:underline;">Projects</a> &middot;
      <a href="https://linkedin.com/in/dev-x-mohit" style="color:#1155cc;text-decoration:underline;">LinkedIn</a> &middot;
      <a href="https://github.com/dev-x-mohit" style="color:#1155cc;text-decoration:underline;">GitHub</a> &middot;
      <a href="https://x.com/dev_x_mohit" style="color:#1155cc;text-decoration:underline;">X</a> &middot;
      <a href="https://instagram.com/dev_x_mohit" style="color:#1155cc;text-decoration:underline;">Instagram</a> &middot;
      <a href="https://mohitlakhara.vercel.app/contact" style="color:#1155cc;text-decoration:underline;">Contact</a>
    </div>
  </div>
  ${pixel}
</body>
</html>`;
}
