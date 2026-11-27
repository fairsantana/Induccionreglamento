import { jsPDF } from 'jspdf';
import { SENA_BADGES } from '../data/senaData';
import type { EvaluationSubmission, FichaGroup } from '../types';

const SENA_LOGO_SVG = `<svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
  <path fill="#39a900" d="M504.2,20.5c-58.3,0.1-105.6,47.4-105.5,105.8c0.1,58.3,47.4,105.6,105.7,105.6 c58.3,0,105.6-47.3,105.6-105.7V126C609.9,67.6,562.6,20.4,504.2,20.5z M155.6,264.6c-18.6,0.1-37.5,1.1-55.2,5.6 c-11.7,3-23,7.8-30.3,15.4c-9.2,9.5-10.4,22.3-5.9,33.3c4,9.7,14.8,16.9,26.8,21.1c25.9,8.9,54.6,10.7,81.8,16.3 c5,1.2,10.6,2.6,13.7,6c3.2,4.1,1.3,9.7-4,12.2c-8.8,4.5-20.1,4.5-30.4,4.4c-9.4-0.4-19.7-1.2-27.2-5.9c-5.5-3.4-6.5-9.1-5.2-14.1 l-60.6,0c-0.2,9.2,1.6,18.9,8.4,26.8c5.6,6.8,14.8,11.5,24.6,14.4c15.7,4.6,32.7,6,49.4,6.4c22.7,0.4,45.8-0.3,67.6-5.4 c13-3.2,25.8-8.3,34.1-16.6c14.8-14.8,11.3-38.3-8.3-49.8c-9.8-5.7-21.5-9.2-33.4-11.5c-17.5-3.6-35.3-6.3-52.9-9.2 c-6.2-1.2-12.8-2.3-18-5.2c-5.5-2.9-5.9-9.8-0.3-12.9c7.2-4.1,16.8-4,25.4-4c9.1,0.2,19,0.7,26.5,5c4.2,2.3,5.9,6.3,5.9,10.1 l57.6-0.1c-0.2-7.3-1.6-14.9-6.9-21.2c-6.2-7.8-17.1-12.7-28.3-15.5C192.8,265.6,174.1,264.7,155.6,264.6L155.6,264.6z M280.6,268.9 l0,137.7l168.1,0l0-30H342.3v-26.7h94.9v-29.3h-94.9l0-21.9l102.6,0l-0.1-29.7L280.6,268.9z M557.5,269c0,0-51.9,0-77.9,0l0,137.7 l59,0l0-92.7l80.8,92.6l81,0.1l0-137.7l-59.1,0l0.1,92L557.5,269z M805.6,269.2c0,0-63.6,91.9-95.6,137.7l61.9,0l14.9-24.8h95.7 l13.9,24.9l68.8,0L874,269.2L805.6,269.2z M836.6,302.1l29.4,49.9l-60.7,0.1L836.6,302.1z M10.6,445.6l0.5,75l280.1-1 c14.3,3.1,22.6,12.4,19.7,33.5L138.6,854.7l56.1,52.5l266.9-461.6L10.6,445.6z M545.2,446.2l262.4,459.6l58-52.1L691.3,552.9 c-2.9-21.2,5.4-30.6,19.7-33.7l280.2,1l-0.1-73.7L545.2,446.2z M500.9,522.3L254.8,944.7l65.4,31.9L484.4,699 c5.7-4.6,11.4-7.1,17.1-7.3c6-0.2,12.2,2,18.3,6.8l163.8,278.4l67.4-35.2L500.9,522.3z" />
</svg>`;

export function buildCertificateCode(submission: EvaluationSubmission): string {
  const seed = `${submission.id}|${submission.ficha}|${submission.documentId}|${submission.totalScore}|${submission.submittedAt}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  const cleanFicha = submission.ficha.replace(/[^A-Z0-9]/gi, '').slice(0, 10) || 'SENA';
  return `SENA-${cleanFicha}-${hex}`;
}

async function renderSenaLogoPng(size = 320): Promise<string | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  return new Promise((resolve) => {
    try {
      const img = new Image();
      const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SENA_LOGO_SVG)}`;
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0, size, size);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = svgDataUrl;
    } catch {
      resolve(null);
    }
  });
}

function formatCertificateDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

function sanitizeFileSegment(value: string): string {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'aprendiz'
  );
}

export interface CertificateOptions {
  submission: EvaluationSubmission;
  fichaInfo?: FichaGroup;
  documentType?: string;
}

export async function downloadApprovalCertificatePdf({
  submission,
  fichaInfo,
  documentType,
}: CertificateOptions): Promise<string> {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297
  const pageHeight = doc.internal.pageSize.getHeight(); // 210
  const centerX = pageWidth / 2;

  // Soft ivory background
  doc.setFillColor(250, 252, 250);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Outer SENA green frame
  doc.setDrawColor(38, 115, 0);
  doc.setLineWidth(1.4);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // Inner SENA navy frame
  doc.setDrawColor(0, 50, 77);
  doc.setLineWidth(0.45);
  doc.rect(13.5, 13.5, pageWidth - 27, pageHeight - 27);

  // Top & bottom subtle accent bars
  doc.setFillColor(57, 169, 0);
  doc.rect(13.5, 13.5, pageWidth - 27, 2.2, 'F');
  doc.setFillColor(0, 50, 77);
  doc.rect(13.5, pageHeight - 15.7, pageWidth - 27, 2.2, 'F');

  // Render SENA Logo
  const logoDataUrl = await renderSenaLogoPng(320);
  if (logoDataUrl) {
    doc.addImage(logoDataUrl, 'PNG', centerX - 10.5, 20, 21, 21);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(57, 169, 0);
    doc.text('SENA', centerX, 32, { align: 'center' });
  }

  // Institutional header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(38, 115, 0);
  doc.text('SERVICIO NACIONAL DE APRENDIZAJE - SENA', centerX, 47, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(73, 92, 86);
  doc.text('INDUCCIÓN SENA INTERACTIVA  |  REGLAMENTO DEL APRENDIZ (ACUERDO 0009 DE 2024)', centerX, 52, {
    align: 'center',
  });

  // Main Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(23);
  doc.setTextColor(0, 50, 77);
  doc.text('CERTIFICADO DE APROBACIÓN', centerX, 64, { align: 'center' });

  // Divider line
  doc.setDrawColor(57, 169, 0);
  doc.setLineWidth(0.8);
  doc.line(centerX - 42, 68, centerX + 42, 68);

  // Recipient intro
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(63, 82, 76);
  doc.text('Se certifica que el(la) aprendiz:', centerX, 78, { align: 'center' });

  // Apprentice Name
  const displayName = submission.apprenticeName.trim().toUpperCase();
  const nameFontSize = displayName.length > 34 ? 17 : 21;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(nameFontSize);
  doc.setTextColor(15, 31, 28);
  doc.text(displayName, centerX, 89, { align: 'center', maxWidth: 230 });

  // Document & Ficha line
  const resolvedDocType = documentType || submission.documentType;
  const docLabel = resolvedDocType
    ? `${resolvedDocType} No. ${submission.documentId}`
    : `Documento de identidad No. ${submission.documentId}`;
  const programLabel = fichaInfo?.programName
    ? `Ficha ${submission.ficha} - ${fichaInfo.programName}`
    : `Ficha de Formación ${submission.ficha}`;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(44, 62, 56);
  doc.text(`Identificado(a) con ${docLabel}  |  ${programLabel}`, centerX, 97.5, {
    align: 'center',
    maxWidth: 245,
  });

  // Approval Statement
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(63, 82, 76);
  const statement =
    'Completó y aprobó satisfactoriamente el ejercicio diagnóstico de Inducción SENA Interactiva, acreditando apropiación de la Identidad e Historia Institucional, Derechos y Deberes, y el Debido Proceso establecidos en el Acuerdo SENA 0009 de 2024.';
  const statementLines = doc.splitTextToSize(statement, 224) as string[];
  doc.text(statementLines, centerX, 107.5, { align: 'center', lineHeightFactor: 1.4 });

  // Achievement summary box
  const boxX = 28;
  const boxY = 124;
  const boxW = pageWidth - 56; // 241
  const boxH = 34;

  doc.setFillColor(238, 246, 240);
  doc.setDrawColor(182, 217, 190);
  doc.setLineWidth(0.5);
  doc.roundedRect(boxX, boxY, boxW, boxH, 2.5, 2.5, 'FD');

  const colW = boxW / 4;
  const cols = [
    {
      label: 'PRECISIÓN GLOBAL',
      value: `${submission.totalScore}%`,
      sub: `${submission.correctCount} de ${submission.totalQuestions} aciertos`,
    },
    {
      label: 'PUNTAJE GAMIFICADO',
      value: `${submission.gamifiedPoints} pts`,
      sub: `Racha máxima: x${submission.maxStreak}`,
    },
    {
      label: 'COMPETENCIAS',
      value: `Id. ${submission.competencyBreakdown.identidad}% | Der. ${submission.competencyBreakdown.reglamento_derechos}%`,
      sub: `Debido Proceso: ${submission.competencyBreakdown.faltas_proceso}%`,
    },
    {
      label: 'INSIGNIAS SENA',
      value: `${submission.badges.length} de ${SENA_BADGES.length} obtenidas`,
      sub:
        submission.badges.length > 0
          ? submission.badges
              .map((id) => SENA_BADGES.find((b) => b.id === id)?.title || id)
              .slice(0, 2)
              .join(', ')
          : 'Aprobación Diagnóstica',
    },
  ];

  cols.forEach((col, idx) => {
    const cx = boxX + colW * idx + colW / 2;
    if (idx > 0) {
      doc.setDrawColor(205, 226, 210);
      doc.setLineWidth(0.35);
      doc.line(boxX + colW * idx, boxY + 5, boxX + colW * idx, boxY + boxH - 5);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(38, 115, 0);
    doc.text(col.label, cx, boxY + 9, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(idx === 2 ? 9.5 : 11.5);
    doc.setTextColor(0, 50, 77);
    doc.text(col.value, cx, boxY + 18, { align: 'center', maxWidth: colW - 6 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(73, 92, 86);
    doc.text(col.sub, cx, boxY + 26, { align: 'center', maxWidth: colW - 6 });
  });

  // Footer: Date, Instructor signature block, Verification Code
  const footerY = 178;
  const issueDate = formatCertificateDate(submission.submittedAt);
  const verificationCode = buildCertificateCode(submission);
  const instructorName = fichaInfo?.instructorName || 'Instructor Líder de Inducción';

  // Left: Date
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 50, 77);
  doc.text('FECHA DE EMISIÓN', 52, footerY - 3, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 31, 28);
  doc.text(issueDate, 52, footerY + 3, { align: 'center' });

  // Center: Instructor signature line
  doc.setDrawColor(130, 148, 142);
  doc.setLineWidth(0.4);
  doc.line(centerX - 36, footerY - 5, centerX + 36, footerY - 5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 31, 28);
  doc.text(instructorName, centerX, footerY + 1, { align: 'center', maxWidth: 80 });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(84, 104, 97);
  doc.text('Proceso de Inducción SENA', centerX, footerY + 6, { align: 'center' });

  // Right: Verification code
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 50, 77);
  doc.text('CÓDIGO DE VERIFICACIÓN', pageWidth - 54, footerY - 3, { align: 'center' });
  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(38, 115, 0);
  doc.text(verificationCode, pageWidth - 54, footerY + 3, { align: 'center' });

  const fileName = `certificado-aprobacion-sena-${sanitizeFileSegment(submission.documentId)}-${sanitizeFileSegment(submission.ficha)}.pdf`;
  doc.save(fileName);
  return fileName;
}
