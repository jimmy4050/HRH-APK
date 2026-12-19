import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { ConsentRecord, HospitalSettings, Language, Patient } from '../types';
import { DICT } from '../i18n/dictionary';
import { formatDateTime, tLoc } from './utils';
import { maskIdLast4, maskMobile } from './crypto';

function el(
  tag: string,
  styles: Partial<CSSStyleDeclaration> = {},
  text?: string
): HTMLElement {
  const node = document.createElement(tag);
  Object.assign(node.style, styles);
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function getFontFamily(lang: Language): string {
  if (lang === 'gu') return '"Noto Sans Gujarati", "Plus Jakarta Sans", sans-serif';
  if (lang === 'hi') return '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  return '"Plus Jakarta Sans", "Noto Sans Gujarati", "Noto Sans Devanagari", sans-serif';
}

async function buildConsentPageNode(
  record: ConsentRecord,
  patient: Patient | undefined,
  settings: HospitalSettings,
  displayLang: Language,
  includeEnglishSideBySide: boolean
): Promise<HTMLElement> {
  const d = DICT[displayLang];
  const enD = DICT.en;
  const qrPayload = JSON.stringify({
    vId: record.verificationId,
    uhid: record.patientUhid,
    tpl: `${record.templateCode}@${record.templateVersion}`,
    hash: (record.sha256Hash || '').slice(0, 16),
    status: record.status,
  });
  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 140,
    margin: 1,
    color: { dark: '#1F2A7C', light: '#FFFFFF' },
  });

  const page = el('div', {
    width: '794px', // A4 at 96dpi
    minHeight: '1123px',
    backgroundColor: '#FFFFFF',
    color: '#0F172A',
    padding: '32px 36px 28px',
    boxSizing: 'border-box',
    fontFamily: getFontFamily(displayLang),
    fontSize: '12px',
    lineHeight: '1.5',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
  });

  // Watermark if withdrawn
  if (record.status === 'withdrawn') {
    const stamp = el(
      'div',
      {
        position: 'absolute',
        top: '42%',
        left: '50%',
        transform: 'translate(-50%, -50%) rotate(-24deg)',
        fontSize: '64px',
        fontWeight: '700',
        color: 'rgba(227, 30, 36, 0.14)',
        border: '6px solid rgba(227, 30, 36, 0.22)',
        padding: '10px 32px',
        borderRadius: '12px',
        letterSpacing: '6px',
        pointerEvents: 'none',
        zIndex: '2',
      },
      d.consents.withdrawnStamp
    );
    page.appendChild(stamp);
  }

  // Header Letterhead
  const header = el('div', {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '3px solid #1F2A7C',
    paddingBottom: '12px',
    marginBottom: '16px',
  });

  const brandLeft = el('div', { display: 'flex', alignItems: 'center', gap: '14px' });
  const logoImg = document.createElement('img');
  logoImg.src = settings.logoDataUrl || '/hospital-logo.jpg';
  logoImg.alt = settings.hospitalName;
  Object.assign(logoImg.style, {
    height: '58px',
    width: 'auto',
    objectFit: 'contain',
  });
  brandLeft.appendChild(logoImg);

  const brandText = el('div');
  brandText.appendChild(
    el(
      'div',
      { fontSize: '18px', fontWeight: '700', color: '#1F2A7C', lineHeight: '1.2' },
      settings.hospitalName
    )
  );
  brandText.appendChild(
    el(
      'div',
      { fontSize: '11px', color: '#E31E24', fontWeight: '600', marginTop: '2px' },
      settings.tagline
    )
  );
  brandText.appendChild(
    el(
      'div',
      { fontSize: '9.5px', color: '#475569', marginTop: '2px' },
      `Reg: ${settings.registrationNumber} · ${settings.phone}`
    )
  );
  brandLeft.appendChild(brandText);
  header.appendChild(brandLeft);

  const qrBox = el('div', { textAlign: 'right' });
  const qrImg = document.createElement('img');
  qrImg.src = qrDataUrl;
  qrImg.alt = 'QR';
  Object.assign(qrImg.style, { width: '68px', height: '68px', display: 'inline-block' });
  qrBox.appendChild(qrImg);
  qrBox.appendChild(
    el(
      'div',
      {
        fontSize: '8.5px',
        fontFamily: '"IBM Plex Mono", monospace',
        color: '#1F2A7C',
        fontWeight: '600',
        marginTop: '2px',
      },
      record.verificationId
    )
  );
  header.appendChild(qrBox);
  page.appendChild(header);

  // Title Bar
  const titleBar = el('div', {
    backgroundColor: '#EEF0FA',
    borderRadius: '8px',
    padding: '10px 14px',
    marginBottom: '14px',
    border: '1px solid #CBD5E1',
  });
  titleBar.appendChild(
    el(
      'div',
      { fontSize: '14px', fontWeight: '700', color: '#1F2A7C' },
      tLoc(record.templateTitleSnapshot, displayLang)
    )
  );
  if (includeEnglishSideBySide && displayLang !== 'en') {
    titleBar.appendChild(
      el(
        'div',
        { fontSize: '11px', color: '#334155', marginTop: '2px', fontFamily: getFontFamily('en') },
        tLoc(record.templateTitleSnapshot, 'en')
      )
    );
  }
  const metaLine = `${record.templateCode} · v${record.templateVersion} · ${d.common.legalReviewLabel}: ${
    record.legalReviewSnapshot === 'approved' ? d.common.legalApproved : d.common.legalPending
  } · ${d.status[record.status]}`;
  titleBar.appendChild(
    el('div', { fontSize: '9.5px', color: '#475569', marginTop: '4px' }, metaLine)
  );
  page.appendChild(titleBar);

  // Patient Summary Grid
  const patGrid = el('div', {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    padding: '10px 12px',
    marginBottom: '14px',
    fontSize: '10.5px',
  });
  const addField = (label: string, value: string) => {
    const cell = el('div');
    cell.appendChild(el('div', { color: '#64748B', fontSize: '9px' }, label));
    cell.appendChild(el('div', { fontWeight: '600', color: '#0F172A' }, value || '—'));
    patGrid.appendChild(cell);
  };
  addField(d.patients.uhid, record.patientUhid);
  addField(d.patients.name, record.patientName);
  addField(d.patients.patientType, record.patientType);
  addField(
    d.patients.age,
    patient ? `${patient.age} / ${patient.sex}` : '—'
  );
  addField(d.patients.mobile, patient ? maskMobile(patient.mobile) : '—');
  addField(d.patients.wardBed, patient?.wardBed || '—');
  addField(d.patients.treatingDoctor, patient?.treatingDoctor || record.doctorName || '—');
  addField(d.patients.department, patient?.department || '—');
  addField(d.consents.signedOn, formatDateTime(record.signedAt || record.createdAt, displayLang));
  page.appendChild(patGrid);

  // Withdrawn notice banner
  if (record.status === 'withdrawn') {
    const wBox = el('div', {
      border: '1.5px solid #E31E24',
      backgroundColor: '#FEF2F2',
      color: '#991B1B',
      borderRadius: '8px',
      padding: '8px 12px',
      marginBottom: '12px',
      fontSize: '10.5px',
    });
    wBox.textContent = `${d.consents.withdrawnStamp} · ${formatDateTime(record.withdrawnAt, displayLang)} · ${
      record.withdrawnReason || ''
    } (${record.withdrawnBy || ''})`;
    page.appendChild(wBox);
  }

  // Emergency notice banner
  if (record.emergencyDetails) {
    const eBox = el('div', {
      border: '1.5px solid #D97706',
      backgroundColor: '#FFFBEB',
      color: '#92400E',
      borderRadius: '8px',
      padding: '8px 12px',
      marginBottom: '12px',
      fontSize: '10.5px',
    });
    eBox.textContent = `${d.wizard.emergencyHeading}: ${record.emergencyDetails.reason} — ${record.emergencyDetails.doctorName} (${formatDateTime(
      record.emergencyDetails.startedAt,
      displayLang
    )})`;
    page.appendChild(eBox);
  }

  // Consent Text Sections (optional side-by-side English copy)
  const secWrap = el('div', { marginBottom: '12px' });
  for (const sec of record.templateSectionsSnapshot) {
    const row = el('div', {
      display: includeEnglishSideBySide && displayLang !== 'en' ? 'grid' : 'block',
      gridTemplateColumns: includeEnglishSideBySide && displayLang !== 'en' ? '1fr 1fr' : undefined,
      gap: '12px',
      marginBottom: '8px',
      paddingBottom: '8px',
      borderBottom: '1px solid #F1F5F9',
    });
    const col1 = el('div');
    col1.appendChild(
      el('div', { fontWeight: '700', fontSize: '11px', color: '#1F2A7C', marginBottom: '2px' }, tLoc(sec.heading, displayLang))
    );
    col1.appendChild(el('div', { fontSize: '10.2px', color: '#1E293B' }, tLoc(sec.body, displayLang)));
    row.appendChild(col1);

    if (includeEnglishSideBySide && displayLang !== 'en') {
      const col2 = el('div', {
        fontFamily: getFontFamily('en'),
        paddingLeft: '10px',
        borderLeft: '1px solid #E2E8F0',
      });
      col2.appendChild(
        el('div', { fontWeight: '700', fontSize: '10.5px', color: '#334155', marginBottom: '2px' }, tLoc(sec.heading, 'en'))
      );
      col2.appendChild(el('div', { fontSize: '9.8px', color: '#475569' }, tLoc(sec.body, 'en')));
      row.appendChild(col2);
    }
    secWrap.appendChild(row);
  }
  page.appendChild(secWrap);

  // Purpose Choices Table
  const pTitle = el(
    'div',
    { fontSize: '11px', fontWeight: '700', color: '#1F2A7C', marginBottom: '6px' },
    d.wizard.granularHeading
  );
  page.appendChild(pTitle);
  const pTable = el('div', {
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    overflow: 'hidden',
    marginBottom: '12px',
    fontSize: '10px',
  });
  record.purposeChoices.forEach((pc, idx) => {
    const def = record.templatePurposesSnapshot.find((p) => p.key === pc.key);
    const label = def ? tLoc(def.label, displayLang) : d.purposes[pc.key];
    const row = el('div', {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '6px 10px',
      borderBottom: idx < record.purposeChoices.length - 1 ? '1px solid #E2E8F0' : 'none',
      backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
    });
    const leftText = `${label} (${pc.essential ? d.common.essential : d.common.optional})${
      includeEnglishSideBySide && displayLang !== 'en' && def ? ` / ${tLoc(def.label, 'en')}` : ''
    }`;
    row.appendChild(el('div', { flex: '1', paddingRight: '12px' }, leftText));
    const statusText = pc.withdrawnAt
      ? `${d.status.withdrawn}`
      : pc.granted
      ? `✓ ${d.common.yes}`
      : `✕ ${d.common.no}`;
    row.appendChild(
      el(
        'div',
        {
          fontWeight: '700',
          color: pc.withdrawnAt ? '#B9151A' : pc.granted ? '#166534' : '#64748B',
        },
        statusText
      )
    );
    pTable.appendChild(row);
  });
  page.appendChild(pTable);

  // Guardian details if present
  if (record.guardian) {
    const gBox = el('div', {
      border: '1px solid #CBD5E1',
      backgroundColor: '#F8FAFC',
      borderRadius: '6px',
      padding: '8px 10px',
      marginBottom: '12px',
      fontSize: '10px',
    });
    gBox.textContent = `${d.wizard.guardianHeading}: ${record.guardian.name} (${record.guardian.relationship}) · ${
      record.guardian.idType
    }: ${maskIdLast4(record.guardian.idLast4)}`;
    page.appendChild(gBox);
  }

  // Disclosure recipients if present
  if (record.disclosureRecipients && record.disclosureRecipients.length > 0) {
    const rBox = el('div', {
      border: '1px solid #CBD5E1',
      borderRadius: '6px',
      padding: '6px 10px',
      marginBottom: '12px',
      fontSize: '10px',
    });
    const names = record.disclosureRecipients
      .map((r) => `${r.name} (${r.relationship}${r.phone ? `, ${r.phone}` : ''})`)
      .join(' · ');
    rBox.textContent = `${d.wizard.disclosureHeading}: ${names}`;
    page.appendChild(rBox);
  }

  // Site marking confirmation
  if (record.siteMarkingConfirmed) {
    const smBox = el('div', {
      border: '1px solid #166534',
      backgroundColor: '#F0FDF4',
      borderRadius: '6px',
      padding: '6px 10px',
      marginBottom: '12px',
      fontSize: '10px',
      color: '#166534',
    });
    smBox.textContent = `✓ ${d.wizard.siteMarkingLabel}: ${record.siteMarkingLocation || ''}`;
    page.appendChild(smBox);
  }

  // Assisted mode statement
  if (record.assistedConsent) {
    page.appendChild(
      el(
        'div',
        {
          fontSize: '9.8px',
          color: '#334155',
          backgroundColor: '#F1F5F9',
          borderRadius: '6px',
          padding: '6px 10px',
          marginBottom: '12px',
        },
        `${d.wizard.assistedMode}: ${record.assistedWitnessStatement || d.wizard.assistedWitnessStatement}`
      )
    );
  }

  // Signatures Grid
  const sigGrid = el('div', {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px',
    marginTop: '6px',
    marginBottom: '12px',
  });
  const addSigBox = (title: string, imgUrl?: string, sub?: string) => {
    const box = el('div', {
      border: '1px solid #CBD5E1',
      borderRadius: '6px',
      padding: '6px 8px',
      textAlign: 'center',
      minHeight: '86px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    });
    box.appendChild(el('div', { fontSize: '9px', fontWeight: '600', color: '#475569' }, title));
    if (imgUrl) {
      const im = document.createElement('img');
      im.src = imgUrl;
      im.alt = title;
      Object.assign(im.style, {
        maxHeight: '48px',
        maxWidth: '100%',
        objectFit: 'contain',
        margin: '4px auto',
      });
      box.appendChild(im);
    } else {
      box.appendChild(el('div', { height: '48px', color: '#CBD5E1', lineHeight: '48px' }, '—'));
    }
    box.appendChild(el('div', { fontSize: '8.8px', color: '#334155' }, sub || ''));
    sigGrid.appendChild(box);
  };
  addSigBox(
    record.guardian ? d.wizard.guardianSignature : d.wizard.patientSignature,
    record.patientSignature || record.thumbImpressionPhoto,
    record.guardian ? record.guardian.name : record.patientName
  );
  addSigBox(
    d.wizard.witnessSignature,
    record.witnessSignature,
    record.witnessName ? `${record.witnessName} (${record.witnessRole || ''})` : ''
  );
  addSigBox(
    d.wizard.doctorSignature,
    record.doctorSignature,
    record.doctorName || ''
  );
  page.appendChild(sigGrid);

  // Proof & Hash Box
  const proofBox = el('div', {
    fontSize: '8.5px',
    fontFamily: '"IBM Plex Mono", monospace',
    color: '#334155',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    padding: '6px 10px',
    marginTop: 'auto',
    wordBreak: 'break-all',
  });
  proofBox.textContent = `${enD.consents.verificationId}: ${record.verificationId} | SHA-256: ${
    record.sha256Hash || 'PENDING'
  } | Device: ${record.deviceId} | Staff: ${record.capturedByName}`;
  page.appendChild(proofBox);

  // Mandatory PDF Footer
  const footer = el('div', {
    borderTop: '1px solid #CBD5E1',
    marginTop: '10px',
    paddingTop: '8px',
    fontSize: '8.8px',
    color: '#475569',
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
  });
  footer.appendChild(el('div', {}, `${settings.hospitalName} · ${settings.address}`));
  footer.appendChild(
    el('div', { textAlign: 'right', whiteSpace: 'nowrap' }, `${d.common.dpoContact}: ${settings.dpoPhone}`)
  );
  page.appendChild(footer);
  page.appendChild(
    el(
      'div',
      { fontSize: '8.5px', color: '#64748B', textAlign: 'center', marginTop: '4px' },
      `${d.common.generatedFooter} · ${settings.dpoEmail}`
    )
  );

  return page;
}

function preparePdfCloneDoc(clonedDoc: Document): void {
  const fontFaceRules: string[] = [];
  Array.from(document.styleSheets).forEach((sheet) => {
    try {
      const rules = sheet.cssRules;
      if (!rules) return;
      for (let i = 0; i < rules.length; i++) {
        const rule = rules[i];
        if (rule.cssText && rule.cssText.startsWith('@font-face')) {
          fontFaceRules.push(rule.cssText);
        }
      }
    } catch {
      // ignore cross-origin stylesheet restrictions
    }
  });
  clonedDoc.querySelectorAll('style, link[rel="stylesheet"]').forEach((n) => n.remove());
  if (fontFaceRules.length > 0) {
    const style = clonedDoc.createElement('style');
    style.textContent = fontFaceRules.join('\n');
    clonedDoc.head.appendChild(style);
  }
  clonedDoc.documentElement.classList.remove('dark');
  clonedDoc.body.style.backgroundColor = '#FFFFFF';
  clonedDoc.body.style.color = '#0F172A';
}

export async function generateConsentPdfBlob(
  records: ConsentRecord[],
  patientsById: Record<string, Patient>,
  settings: HospitalSettings,
  overrideLang?: Language,
  includeEnglishSideBySide = false
): Promise<Blob> {
  const host = el('div', {
    position: 'fixed',
    left: '-10000px',
    top: '0',
    width: '794px',
    zIndex: '-1',
    backgroundColor: '#FFFFFF',
  });
  document.body.appendChild(host);

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      const pat = patientsById[rec.patientId];
      const lang = overrideLang || rec.language;
      host.innerHTML = '';
      const node = await buildConsentPageNode(rec, pat, settings, lang, includeEnglishSideBySide);
      host.appendChild(node);

      // Give browser a moment to decode images
      await new Promise((r) => setTimeout(r, 80));

      const canvas = await html2canvas(node, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FFFFFF',
        logging: false,
        onclone: preparePdfCloneDoc,
      });
      const imgData = canvas.toDataURL('image/jpeg', 0.92);
      if (i > 0) pdf.addPage();
      const imgRatio = canvas.height / canvas.width;
      const targetW = pageW;
      const targetH = Math.min(pageH, targetW * imgRatio);
      pdf.addImage(imgData, 'JPEG', 0, 0, targetW, targetH);
    }

    return pdf.output('blob');
  } finally {
    document.body.removeChild(host);
  }
}

export async function generateReportPdfBlob(
  title: string,
  subtitle: string,
  headers: string[],
  rows: string[][],
  settings: HospitalSettings,
  lang: Language
): Promise<Blob> {
  const d = DICT[lang];
  const host = el('div', {
    position: 'fixed',
    left: '-10000px',
    top: '0',
    width: '794px',
    zIndex: '-1',
    backgroundColor: '#FFFFFF',
  });
  document.body.appendChild(host);
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const page = el('div', {
      width: '794px',
      minHeight: '1123px',
      padding: '32px 36px',
      boxSizing: 'border-box',
      backgroundColor: '#FFFFFF',
      color: '#0F172A',
      fontFamily: getFontFamily(lang),
      display: 'flex',
      flexDirection: 'column',
    });

    const header = el('div', {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      borderBottom: '3px solid #1F2A7C',
      paddingBottom: '10px',
      marginBottom: '16px',
    });
    const logo = document.createElement('img');
    logo.src = settings.logoDataUrl || '/hospital-logo.jpg';
    logo.style.height = '44px';
    header.appendChild(logo);
    const hText = el('div');
    hText.appendChild(el('div', { fontSize: '16px', fontWeight: '700', color: '#1F2A7C' }, settings.hospitalName));
    hText.appendChild(el('div', { fontSize: '10px', color: '#E31E24' }, settings.tagline));
    header.appendChild(hText);
    page.appendChild(header);

    page.appendChild(el('div', { fontSize: '15px', fontWeight: '700', color: '#0F172A' }, title));
    page.appendChild(el('div', { fontSize: '10px', color: '#475569', marginBottom: '14px' }, subtitle));

    const table = el('table', {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: '9.5px',
    });
    const thead = document.createElement('thead');
    const htr = document.createElement('tr');
    headers.forEach((h) => {
      const th = el(
        'th',
        {
          textAlign: 'left',
          padding: '6px 8px',
          backgroundColor: '#1F2A7C',
          color: '#FFFFFF',
          border: '1px solid #1F2A7C',
        },
        h
      );
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    rows.slice(0, 40).forEach((r, idx) => {
      const tr = document.createElement('tr');
      r.forEach((cell) => {
        tr.appendChild(
          el(
            'td',
            {
              padding: '5px 8px',
              border: '1px solid #E2E8F0',
              backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
            },
            cell
          )
        );
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    page.appendChild(table);

    const footer = el('div', {
      marginTop: 'auto',
      paddingTop: '12px',
      borderTop: '1px solid #CBD5E1',
      fontSize: '8.5px',
      color: '#475569',
      display: 'flex',
      justifyContent: 'space-between',
    });
    footer.appendChild(el('div', {}, `${settings.address} · ${d.common.dpoContact}: ${settings.dpoPhone}`));
    footer.appendChild(el('div', {}, d.common.generatedFooter));
    page.appendChild(footer);

    host.appendChild(page);
    await new Promise((r) => setTimeout(r, 80));
    const canvas = await html2canvas(page, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FFFFFF',
      logging: false,
      onclone: preparePdfCloneDoc,
    });
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const imgH = (canvas.height / canvas.width) * pageW;
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pageW, Math.min(pdf.internal.pageSize.getHeight(), imgH));
    return pdf.output('blob');
  } finally {
    document.body.removeChild(host);
  }
}
