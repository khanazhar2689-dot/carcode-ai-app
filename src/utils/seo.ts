const DEFAULT_TITLE =
  'CarCode AI - Free Car OBD2 Error Code Meaning & Repair Cost in India (Hinglish)';
const DEFAULT_DESCRIPTION =
  'Instant OBD-II fault code scanner & explainer for Indian cars (Maruti, Tata, Mahindra, Hyundai). Get simple Hinglish meaning, causes, DIY checks, and INR repair cost estimates.';
const BASE_SITE_URL = 'https://carcode-ai-app.vercel.app';

function upsertMeta(selector: string, attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function updateSeoForCode(code?: string, titleHint?: string, carHint?: string) {
  if (!code) {
    document.title = DEFAULT_TITLE;
    upsertMeta('meta[name="description"]', 'name', 'description', DEFAULT_DESCRIPTION);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', DEFAULT_TITLE);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', DEFAULT_DESCRIPTION);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', `${BASE_SITE_URL}/`);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', DEFAULT_TITLE);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', DEFAULT_DESCRIPTION);
    upsertCanonical(`${BASE_SITE_URL}/`);
    return;
  }

  const normalized = code.toUpperCase();
  const titleText = titleHint
    ? `${normalized} (${titleHint}) Meaning & Repair Cost in India | CarCode AI`
    : `${normalized} Car Error Code Meaning & Repair Cost in India | CarCode AI`;
  const carPhrase = carHint ? ` for ${carHint} and Indian cars` : ' for Indian cars (Maruti, Tata, Mahindra, Hyundai)';
  const descText = `Check ${normalized}${titleHint ? ` - ${titleHint}` : ''} meaning in Hinglish & Hindi${carPhrase}. View top causes, DIY checks, and workshop repair cost in INR (₹).`;
  const url = `${BASE_SITE_URL}/?code=${encodeURIComponent(normalized)}`;

  document.title = titleText;
  upsertMeta('meta[name="description"]', 'name', 'description', descText);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', titleText);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', descText);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', url);
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', titleText);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', descText);
  upsertCanonical(url);
}

export function syncCodeQueryParam(code?: string) {
  try {
    const url = new URL(window.location.href);
    if (code) {
      const normalized = code.toUpperCase();
      if (url.searchParams.get('code') !== normalized) {
        url.searchParams.set('code', normalized);
        window.history.pushState({ code: normalized }, '', url.toString());
      }
    } else if (url.searchParams.has('code')) {
      url.searchParams.delete('code');
      window.history.pushState({}, '', url.toString());
    }
  } catch {
    // Ignore history API restrictions
  }
}
