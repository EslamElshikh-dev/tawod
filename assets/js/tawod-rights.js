(() => {
  const t = (a, e) => document.documentElement.lang === 'ar' ? a : e;
  const el = (id) => document.getElementById(id);
  const start = el('rightsStart'),
    verify = el('rightsVerify'),
    track = el('rightsTrack'),
    message = el('rightsMessage');
  const statuses = {
    manual: t('تحقق يدوي', 'Manual review'),
    challenge: t('بانتظار التحقق', 'Awaiting verification'),
    verified: t('قيد المراجعة', 'Under review'),
    reviewed: t('بانتظار الاعتماد', 'Awaiting approval'),
    approved: t('تم الاعتماد', 'Approved'),
    running: t('قيد التنفيذ', 'In progress'),
    copies: t('التحقق من النسخ المتبقية', 'Verifying remaining copies'),
    retained: t('حُفظ الجزء الملزم نظاماً فقط', 'Limited legal retention'),
    complete: t('اكتمل الطلب', 'Complete'),
    denied: t('تعذّر التنفيذ، تواصل معنا للتفاصيل', 'Unable to fulfil. Contact us for details.'),
  };
  let credentials;
  for (const [form, action] of [[start, 'start'], [verify, 'verify'], [track, 'caseStatus']]) {
    const button = form.querySelector('button');
    button.disabled = false;
    form.onsubmit = async (event) => {
      event.preventDefault();
      button.disabled = true;
      try {
        const body = {
          action,
          ...Object.fromEntries(new FormData(form)),
          ...(action === 'verify' ? credentials : {}),
        };
        const response = await fetch('/functions/v1/tawod-opportunities', {
          method: 'POST',
          cache: 'no-store',
          credentials: 'omit',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        const data = await response.json();
        if (!response.ok) throw Error();
        if (action === 'start') {
          credentials = { id: data.id, ticket: data.ticket };
          start.reset();
          start.hidden = true;
          verify.hidden = false;
          message.textContent = t(
            'إذا تطابقت البيانات، يُرسل رمز للجوال المسجل. احتفظ برقم الحالة ورمز المتابعة ولا تشاركهما. ',
            'If the details match, a code goes to your registered phone. Keep both your case ID and tracking key private. ',
          ) + data.id + ' / ' + data.ticket;
        } else {
          if (action === 'verify') {
            verify.hidden = true;
            track.elements.id.value = credentials.id;
            track.elements.ticket.value = credentials.ticket;
          }
          form.reset();
          message.textContent = statuses[data.state] + ' · ' + t('موعد المعالجة ', 'Due ') +
            new Date(data.due).toLocaleDateString(t('ar-SA-u-ca-gregory', 'en-GB'), {
              timeZone: 'Asia/Riyadh',
            }) + (action === 'verify' ? ' · ' + credentials.id + ' / ' + credentials.ticket : '');
        }
      } catch {
        message.textContent =
          t('راجع البيانات أو اطلب التحقق اليدوي.', 'Check your details or request manual verification.') +
          (action === 'verify' ? ' ' + credentials.id + ' / ' + credentials.ticket : '');
      } finally {
        button.disabled = false;
        message.focus();
      }
    };
  }
  addEventListener('pagehide', () => {
    start.reset();
    verify.reset();
    track.reset();
    credentials = null;
    message.textContent = '';
    start.hidden = false;
    verify.hidden = true;
  });
})();
