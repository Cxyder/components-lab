// This factory runs both during the Node build and in the standalone browser
// catalogue. Keep it dependency-free so both paths return the exact same bytes.
export function createExports(license) {
  const htmlNotice = '\n\n<!--\n' + license + '\n-->';
  const codeNotice = '\n\n/*!\n' + license + '\n*/';

  function scriptFor(item) {
    return "document.querySelectorAll('" + item.scope + "').forEach(" + item.mount + ');';
  }

  function parts(item) {
    const script = scriptFor(item);
    const all =
      item.html + '\n\n<style>\n' + item.css + '\n</style>\n\n<script>\n' + script + '\n</script>';
    return {
      Tutto: all + htmlNotice,
      HTML: item.html + htmlNotice,
      CSS: item.css + codeNotice,
      JS: script + codeNotice
    };
  }

  function fileFor(item) {
    const heading = item.name.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<title>Numen UI · ' + heading + '</title>',
      '<style>body{display:grid;place-items:center;min-height:100svh;margin:0;background:#101012}</style>',
      '<style>',
      item.css,
      '</style>',
      '</head>',
      '<body>',
      item.html,
      '',
      '<script>',
      scriptFor(item),
      '</script>' + htmlNotice,
      '</body>',
      '</html>',
      ''
    ].join('\n');
  }

  return { scriptFor, parts, fileFor };
}
