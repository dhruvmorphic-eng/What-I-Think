// Convert the blog's custom embeds to portable text without altering fenced code.
export function readerMarkdown(source: string, origin: string) {
  return source.split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/gm).map((part, i) => {
    if (i % 2) return part;
    return part
      .replace(/<div class="yt"[^>]*>[\s\S]*?<a class="yt-link" href="([^"]+)">([^<]+)<\/a>\s*<\/div>/g, '[Video — $2]($1)')
      .replace(/<figure class="tweet">([\s\S]*?)<\/figure>/g, (_, quote: string) =>
        quote.replace(/<a href="([^"]+)">([^<]+)<\/a>/g, '[$2]($1)')
          .replace(/<\/?(?:blockquote|p|footer|strong)\b[^>]*>/g, '')
          .trim().split('\n').map(line => '> ' + line).join('\n'))
      .replace(/<span id="[^"]+" aria-hidden="true"><\/span>\s*/g, '')
      .replace(/==(.+?)==/g, '$1')
      .replace(/\]\(\/(?!\/)/g, `](${origin}/`);
  }).join('');
}
