type AnalyticsWindow = Window & {
  plausible?: (event: string, options?: Record<string, string>) => void;
};

const analyticsId = import.meta.env.PUBLIC_ANALYTICS_ID;

if (analyticsId) {
  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://plausible.io/js/script.js';
  script.dataset.domain = analyticsId;
  document.head.appendChild(script);
}

export function trackEvent(name: string, props?: Record<string, string>): void {
  const analyticsWindow = window as AnalyticsWindow;
  try {
    analyticsWindow.plausible?.(name, props);
  } catch {
    // 统计失败不得影响页面或表单
  }
}

window.addEventListener('site:form-submit', () => {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  const source = form?.querySelector<HTMLInputElement>('input[name="sourceSection"]')?.value ?? 'unknown';
  trackEvent('form_submit', { source });
});
