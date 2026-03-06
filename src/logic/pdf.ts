// src/logic/pdf.ts
import jsPDF from "jspdf";
import { RobotoRegular } from "../fonts/roboto-base64";
import type { ResumenClinico } from "./types";

export async function descargarPDF(resumenClinico: ResumenClinico): Promise<void> {
  const doc = new jsPDF();

  doc.addFileToVFS("Roboto-Regular.ttf", RobotoRegular);
  doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
  doc.setFont("Roboto");

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const loadImage = (src: string): Promise<string | null> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  };

  const [logoUNAM, logoDGAS] = await Promise.all([
    loadImage("/unam_logo.png"),
    loadImage("/dgas_logo.png"),
  ]);

  if (logoUNAM) doc.addImage(logoUNAM, "PNG", margin, y, 20, 20);
  if (logoDGAS) doc.addImage(logoDGAS, "PNG", pageWidth - margin - 20, y, 20, 20);

  doc.setFontSize(11);
  doc.setTextColor(0, 60, 113);
  doc.text("UNIVERSIDAD NACIONAL AUTÓNOMA DE MÉXICO", pageWidth / 2, y + 6, { align: "center" });
  doc.setFontSize(8);
  doc.text("DIRECCIÓN GENERAL DE ATENCIÓN A LA SALUD", pageWidth / 2, y + 11, { align: "center" });
  doc.text("DIRECCIÓN DE ATENCIÓN MÉDICA", pageWidth / 2, y + 15, { align: "center" });

  y += 22;
  doc.setDrawColor(177, 144, 59);
  doc.setLineWidth(0.7);
  doc.line(margin, y, pageWidth - margin, y);

  y += 8;
  doc.setFontSize(13);
  doc.setTextColor(0, 60, 113);
  doc.text("HISTORIA CLÍNICA", pageWidth / 2, y, { align: "center" });

  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text("Resumen generado por asistente preclínico", pageWidth / 2, y, { align: "center" });

  y += 8;

  function capitalize(str: string): string {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function formatLabel(label: string): string {
    return label
      .replace(/_/g, " ")
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  }

  function addSection(title: string) {
    doc.setFillColor(245, 247, 250);
    doc.roundedRect(margin, y - 3, contentWidth, 8, 1.5, 1.5, "F");
    doc.setFontSize(9);
    doc.setTextColor(0, 60, 113);
    doc.text(title.toUpperCase(), margin + 3, y + 2);
    y += 10;
  }

  function addField(label: string, value: string) {
    const prettyLabel = formatLabel(label);
    const prettyValue = value?.trim() ? capitalize(value) : "No registrado";
    const isEmpty = !value?.trim();

    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    doc.text(`${prettyLabel}:`, margin + 2, y);
    y += 4;

    if (isEmpty) {
      doc.setTextColor(160, 160, 160);
    } else {
      doc.setTextColor(40, 40, 40);
    }

    const lines = doc.splitTextToSize(prettyValue, contentWidth - 4);
    doc.text(lines, margin + 2, y);
    y += lines.length * 4 + 3;
  }

  function addFieldRow(fields: { label: string; value: string }[]) {
    const colWidth = contentWidth / fields.length;
    fields.forEach((field, index) => {
      const x = margin + index * colWidth;
      const prettyLabel = formatLabel(field.label);
      const prettyValue = field.value?.trim() ? capitalize(field.value) : "No registrado";
      const isEmpty = !field.value?.trim();

      doc.setFontSize(9);
      doc.setTextColor(60, 60, 60);
      doc.text(`${prettyLabel}:`, x + 2, y);

      if (isEmpty) {
        doc.setTextColor(160, 160, 160);
      } else {
        doc.setTextColor(40, 40, 40);
      }

      doc.text(prettyValue, x + 2, y + 4);
    });
    y += 11;
  }

  function addDivider() {
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.2);
    doc.line(margin + 2, y, pageWidth - margin - 2, y);
    y += 5;
  }

  addSection("1. Ficha de Identificación");
  addFieldRow([
    { label: "Nombre completo", value: resumenClinico.nombre_completo },
    { label: "Número de cuenta", value: resumenClinico.numero_cuenta },
  ]);
  addFieldRow([
    { label: "Edad", value: resumenClinico.edad ? `${resumenClinico.edad} años` : "" },
    { label: "Fecha", value: resumenClinico.fecha_elaboracion || new Date().toLocaleDateString("es-MX") },
  ]);
  addDivider();

  addSection("2. Motivo de Consulta");
  addField("Motivo", resumenClinico.motivo_consulta);
  addField("Síntomas actuales", resumenClinico.sintomas);
  addDivider();

  addSection("3. Antecedentes Heredofamiliares");
  addField("Antecedentes familiares", resumenClinico.antecedentes_familiares);
  addDivider();

  addSection("4. Antecedentes Personales Patológicos");
  addField("Enfermedades previas", resumenClinico.enfermedades_previas);
  addField("Cirugías previas", resumenClinico.cirugias_previas);
  addFieldRow([
    { label: "Alergias", value: resumenClinico.alergias },
    { label: "Medicamentos actuales", value: resumenClinico.medicamentos_actuales },
  ]);
  addDivider();

  addSection("5. Antecedentes No Patológicos");
  addField("Hábitos de vida", resumenClinico.habitos_de_vida);
  addDivider();

  if (resumenClinico.informacion_adicional?.trim()) {
    addSection("6. Información Adicional");
    addField("Observaciones", resumenClinico.informacion_adicional);
  }

  const footerY = pageHeight - 10;
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.2);
  doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text("Documento generado por sistema de asistente preclínico UNAM", margin, footerY);
  doc.text("Página 1 de 1", pageWidth - margin, footerY, { align: "right" });

  let nombre = resumenClinico.nombre_completo || "Paciente";
  nombre = nombre.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]/g, "");
  const fecha = new Date().toISOString().split("T")[0];
  const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Historia_Clinica_${nombre}_${fecha}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}