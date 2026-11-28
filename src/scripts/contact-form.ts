type FieldName = 'name' | 'company' | 'email' | 'phone' | 'message';

const form = document.querySelector<HTMLFormElement>('[data-contact-form]');

if (form) {
  const submitButton = form.querySelector<HTMLButtonElement>('[data-submit]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  let submitting = false;

  const setError = (field: FieldName, message: string) => {
    const slot = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
    if (slot) slot.textContent = message;
  };

  const clearErrors = () => {
    (['name', 'company', 'email', 'phone', 'message'] as FieldName[]).forEach((field) =>
      setError(field, ''),
    );
  };

  const showStatus = (message: string, isError = false) => {
    if (!status) return;
    status.textContent = message;
    status.hidden = false;
    status.classList.toggle('bg-brand-50', !isError);
    status.classList.toggle('text-brand-700', !isError);
    status.classList.toggle('bg-red-50', isError);
    status.classList.toggle('text-red-700', isError);
  };

  const validate = (data: FormData): FieldName | null => {
    clearErrors();
    const name = String(data.get('name') ?? '').trim();
    const company = String(data.get('company') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();

    if (!name) {
      setError('name', '请填写姓名');
      return 'name';
    }
    if (!company) {
      setError('company', '请填写企业名称');
      return 'company';
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('email', '请填写有效的邮箱地址');
      return 'email';
    }
    if (phone && !/^\+?[\d\s-]+$/.test(phone)) {
      setError('phone', '电话仅支持数字、+、- 和空格');
      return 'phone';
    }
    if (!message) {
      setError('message', '请填写需求描述');
      return 'message';
    }
    return null;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitting) {
      showStatus('您的咨询已收到，我们会尽快与您联系。');
      return;
    }

    const data = new FormData(form);
    const firstInvalid = validate(data);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    const endpoint = import.meta.env.PUBLIC_FORMSPREE_ENDPOINT;
    if (!endpoint) {
      showStatus('表单服务尚未配置，请发送邮件至 hello@example.com 联系我们。', true);
      return;
    }

    submitting = true;
    if (submitButton) submitButton.disabled = true;
    showStatus('正在提交，请稍候…');

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data.entries())),
      });

      if (!response.ok) throw new Error(`Submission failed: ${response.status}`);

      showStatus('提交成功！我们会在 1 个工作日内与您联系。');
      form.reset();
      window.dispatchEvent(new CustomEvent('site:form-submit'));
    } catch {
      showStatus('提交失败，请稍后重试或直接发送邮件至 hello@example.com。', true);
    } finally {
      submitting = false;
      if (submitButton) submitButton.disabled = false;
    }
  });
}
