import jsPDF from 'jspdf';
import { Assessment, GhanaMapping } from '../types';
import { getStyleDescription } from './scoring';

export function generatePDF(assessment: Assessment, userName: string, ghanaMapping: GhanaMapping) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;

  // Header
  doc.setFontSize(20);
  doc.text('Thinking Styles Assessment Report', pageWidth / 2, yPos, { align: 'center' });
  yPos += 10;

  doc.setFontSize(12);
  doc.text(userName, pageWidth / 2, yPos, { align: 'center' });
  yPos += 6;

  doc.setFontSize(10);
  doc.text(`Date: ${new Date(assessment.completedAt).toLocaleDateString()}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 15;

  // Main Style
  const mainStyle = assessment.score.kolb?.style || assessment.score.sternberg?.style || assessment.score.dualProcess?.style || '';
  doc.setFontSize(16);
  doc.text(`Your Style: ${mainStyle}`, 20, yPos);
  yPos += 10;

  // Description
  const description = getStyleDescription(assessment.type, mainStyle);
  doc.setFontSize(10);
  const descLines = doc.splitTextToSize(description, pageWidth - 40);
  doc.text(descLines, 20, yPos);
  yPos += descLines.length * 5 + 10;

  // Scores
  doc.setFontSize(14);
  doc.text('Your Scores:', 20, yPos);
  yPos += 8;

  doc.setFontSize(10);
  if (assessment.score.kolb) {
    doc.text(`Concrete Experience: ${assessment.score.kolb.scores.CE}`, 25, yPos);
    yPos += 6;
    doc.text(`Reflective Observation: ${assessment.score.kolb.scores.RO}`, 25, yPos);
    yPos += 6;
    doc.text(`Abstract Conceptualization: ${assessment.score.kolb.scores.AC}`, 25, yPos);
    yPos += 6;
    doc.text(`Active Experimentation: ${assessment.score.kolb.scores.AE}`, 25, yPos);
    yPos += 10;
  } else if (assessment.score.sternberg) {
    doc.text(`Analytical: ${assessment.score.sternberg.scores.analytical}`, 25, yPos);
    yPos += 6;
    doc.text(`Creative: ${assessment.score.sternberg.scores.creative}`, 25, yPos);
    yPos += 6;
    doc.text(`Practical: ${assessment.score.sternberg.scores.practical}`, 25, yPos);
    yPos += 10;
  } else if (assessment.score.dualProcess) {
    doc.text(`Intuitive (System 1): ${assessment.score.dualProcess.scores.system1}`, 25, yPos);
    yPos += 6;
    doc.text(`Reflective (System 2): ${assessment.score.dualProcess.scores.system2}`, 25, yPos);
    yPos += 10;
  }

  // Ghana Education Guidance
  doc.setFontSize(14);
  doc.text('Ghana Education Guidance', 20, yPos);
  yPos += 8;

  doc.setFontSize(10);
  doc.text('Recommended SHS Tracks:', 20, yPos);
  yPos += 6;
  ghanaMapping.shsTrack.forEach((track) => {
    doc.text(`• ${track}`, 25, yPos);
    yPos += 5;
  });
  yPos += 5;

  doc.text('Suggested Tertiary Focus Areas:', 20, yPos);
  yPos += 6;
  ghanaMapping.tertiaryFocus.forEach((area) => {
    doc.text(`• ${area}`, 25, yPos);
    yPos += 5;
  });
  yPos += 5;

  doc.text('Career Suggestions:', 20, yPos);
  yPos += 6;
  ghanaMapping.careerSuggestions.forEach((career) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    doc.text(`• ${career}`, 25, yPos);
    yPos += 5;
  });
  yPos += 5;

  if (yPos > 250) {
    doc.addPage();
    yPos = 20;
  }

  doc.text('Decision-Making Tip:', 20, yPos);
  yPos += 6;
  const tipLines = doc.splitTextToSize(ghanaMapping.decisionTip, pageWidth - 40);
  doc.text(tipLines, 25, yPos);

  // Save
  doc.save(`thinking-styles-report-${userName.replace(/\s+/g, '-')}.pdf`);
}
