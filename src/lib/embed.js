// YouTube links play inside the page; direct video files use the browser player
export function embed(url) {
  try {
    const u = new URL(url);
    const yt = u.hostname.includes('youtu.be') ? u.pathname.slice(1) : u.hostname.includes('youtube.com') ? (u.searchParams.get('v') || u.pathname.split('/').pop()) : null;
    if (yt) return { frame: 'https://www.youtube-nocookie.com/embed/' + yt, cover: `https://i.ytimg.com/vi/${yt}/maxresdefault.jpg`, smallCover: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` };
  } catch {}
  return /\.(mp4|webm|ogg)(\?|$)/i.test(url) ? { file: url } : { link: url };
}
