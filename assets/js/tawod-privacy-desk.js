(() => {
  const $ = (id) => document.getElementById(id), box = $('queue'), msg = $('feedback');
  const names = {
    challenge: 'بانتظار التحقق',
    manual: 'تحقق يدوي',
    verified: 'تم التحقق',
    reviewed: 'بانتظار اعتماد مستقل',
    approved: 'اعتماد مؤقت',
    running: 'جارٍ التنفيذ',
    retained: 'حفظ نظامي معزول',
    copies: 'مراجعة النسخ',
  };
  const rights = {
    erase: 'إتلاف',
    future: 'إيقاف التواصل',
    withdraw: 'سحب الموافقة',
    closure: 'انتهاء الحاجة',
    expiry: 'انتهاء المدة',
    correct: 'تصحيح',
    access: 'اطلاع',
    copy: 'نسخة',
  };
  const dt = (v) => new Date(v).toLocaleDateString('ar-SA-u-ca-gregory', { timeZone: 'Asia/Riyadh' });
  const create = (tag, parent, text) => {
    const n = document.createElement(tag);
    n.textContent = text;
    parent.append(n);
    return n;
  };
  async function send(body) {
    const token = sessionStorage.getItem('opportunityStaffSession');
    if (!token) throw Error();
    const r = await fetch('/functions/v1/tawod-opportunities', {
      method: 'POST',
      credentials: 'omit',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(body),
    });
    if (!r.ok || sessionStorage.getItem('opportunityStaffSession') !== token) throw Error();
    return r.json();
  }
  const failure = () => {
    msg.textContent = 'تعذّر إتمام الإجراء. راجع صلاحية الجلسة والتفويض وحالة الطلب.';
  };
  const ask = (text) => {
    const answer = prompt(text);
    if (!answer) throw Error();
    return answer;
  };
  const proof = () => ask('معرّف إثبات الإجراء المسجّل في النظام المعتمد (UUID)');
  function button(parent, text, fn) {
    const el = create('button', parent, text);
    el.type = 'button';
    el.onclick = async () => {
      el.disabled = true;
      try {
        await fn();
      } catch {
        failure();
      } finally {
        el.disabled = false;
      }
    };
  }
  let offset = 0;
  async function refresh() {
    box.replaceChildren();
    const { rows, receipts, reviews, role } = await send({ action: 'queue', offset });
    const reviewer = role === 'reviewer';
    $('manual').parentElement.hidden = !reviewer;
    msg.textContent = 'الحالات المفتوحة ' + rows.length + ' · النسخ المعلّقة ' + receipts.length +
      ' · مراجعات الاحتفاظ ' + reviews.length;
    if (offset) {
      button(box, 'السابق', async () => {
        offset = Math.max(0, offset - 100);
        await refresh();
      });
    }
    if (rows.length === 100) {
      button(box, 'التالي', async () => {
        offset += 100;
        await refresh();
      });
    }
    for (const row of rows) {
      const card = create('article', box, ''), id = row.id;
      create(
        'strong',
        card,
        rights[row.right_kind] + ' · ' + names[row.state] + (row.held ? ' · حفظ ملزم' : ''),
      );
      create('p', card, id + ' · المهلة ' + dt(row.due));
      if (row.alert) {
        create(
          'strong',
          card,
          row.alert === 'overdue' ? 'تجاوز المهلة · تصعيد فوري' : 'تنبيه اليوم ' + row.alert,
        );
      }
      const act = async (action, fields = {}) => {
        await send({ id, action, ...fields });
        await refresh();
      };
      if (reviewer && !row.extended) {
        button(card, 'توثيق إشعار التمديد', () =>
          act('extend', {
            reason: ask('multiple لتعدد الطلبات أو exceptional للجهد غير المعتاد'),
            proof: proof(),
          }));
      }
      if (['manual', 'challenge'].includes(row.state)) {
        if (reviewer) {
          button(
            card,
            'توثيق تعذّر التحقق بعد إشعار مسبب',
            () => act('deny', { reason: 'unverified', proof: proof() }),
          );
          button(card, 'توثيق التحقق اليدوي', () =>
            act('manualVerify', {
              reference: ask('مرجع الطلب'),
              phone: ask('الجوال المسجل'),
              proof: proof(),
            }));
        }
        continue;
      }
      if (row.state === 'copies') {
        if (reviewer) button(card, 'التحقق من اكتمال الإتلاف', () => act('close'));
        continue;
      }
      if (['access', 'copy', 'correct'].includes(row.right_kind)) {
        if (reviewer) {
          button(card, 'مراجعة بيانات صاحب الطلب', async () => {
            const r = await send({ id, action: 'subject' });
            const node = create('pre', card, JSON.stringify(r.data, null, 2));
            setTimeout(() => node.remove(), 60000);
          });
          button(
            card,
            'إثبات التنفيذ',
            () =>
              act('fulfil', {
                proof: proof(),
                ...(row.right_kind === 'correct'
                  ? { key: ask('name أو city أو specialty'), value: ask('القيمة المصححة') }
                  : {}),
              }),
          );
        }
        continue;
      }
      if (reviewer) {
        if (row.right_kind === 'future') {
          button(card, 'توثيق عدم وجود سجل للفرص اللاحقة', () => act('confirmAbsent', { proof: proof() }));
        }
        if (row.held) button(card, 'رفع الحفظ عند انتهاء مدته', () => act('release', { proof: proof() }));
        else if (['erase', 'withdraw', 'closure'].includes(row.right_kind)) {
          button(card, 'حفظ ملزم', () =>
            act('hold', {
              reason: ask('statute أو proceeding'),
              fields: ask('identity,files,review,pool').split(','),
              until: ask('تاريخ انتهاء الحفظ ISO'),
              proof: proof(),
            }));
        }
      }
      button(card, 'معاينة نطاق الإتلاف', async () => {
        const p = await send({ id, action: 'preview' });
        create(
          'p',
          card,
          'طلبات ' + p.rows + ' · مرفقات ' + p.files + ' · سجل فرص لاحقة ' + p.pool + ' · نسخ وإثباتات ' +
            p.copies,
        );
        if (p.held) create('p', card, 'سيبقى معزولاً حتى رفع الحفظ واعتماد جديد · ' + p.kept.join('، '));
        if (p.sealed) create('p', card, 'يشمل هذا القرار الجزء المعزول بعد رفع الحفظ.');
        if (row.state === 'retained') return;
        if (
          reviewer &&
          (['verified', 'reviewed'].includes(row.state) ||
            (row.approved_until && Date.parse(row.approved_until) <= Date.now()))
        ) {
          button(card, 'إحالة للاعتماد المستقل', () => act('review', { digest: p.digest, partial: p.held }));
        }
        if (!reviewer && row.state === 'reviewed') {
          button(card, 'اعتماد النطاق التجريبي', () => {
            if (
              confirm('اعتماد هذه الحالة التجريبية فقط لمدة 15 دقيقة؟ لن يتم تشغيل عامل الإتلاف من اللوحة.')
            ) return act('approve', { digest: p.digest, partial: p.held, confirm: true });
          });
        }
      });
    }
    for (const row of receipts) {
      button(box, 'توثيق مصير النسخة · ' + row.category + ' · ' + row.id, async () => {
        await send({ action: 'receipt', id: row.id, proof: proof() });
        await refresh();
      });
    }
    for (const row of reviews) {
      button(box, 'مراجعة ضرورة الاستمرار · ' + row.application, async () => {
        await send({ action: 'renew', id: row.application, proof: proof() });
        await refresh();
      });
    }
  }
  $('manual').onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    try {
      await send({ ...f, action: 'manual', opened: new Date(f.opened).toISOString() });
      e.target.reset();
      await refresh();
    } catch {
      failure();
    }
  };
  $('reload').onclick = () => refresh().catch(failure);
  addEventListener('pagehide', () => box.replaceChildren());
  refresh().catch(failure);
})();
