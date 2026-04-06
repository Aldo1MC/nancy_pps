// src/logic/pdf.ts
// src/logic/pdf.ts
import jsPDF from "jspdf";
import { RobotoRegular } from "../fonts/roboto-base64";
import type { ResumenClinico } from "./types"; // Nuestro puente

export async function descargarPDF(resumenClinico: ResumenClinico): Promise<void> {
  const doc = new jsPDF();

  // ... (Toda la configuración inicial de fuentes, logos y cabecera se mantiene igual)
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
  doc.text("HISTORIA CLÍNICA PARA LA OBTENCION DE CERTIFICADO MEDICO", pageWidth / 2, y, { align: "center" });
  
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

  function addPatologiaRow(label: string, laTiene: boolean) {
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y + 2, margin + contentWidth, y + 2);

    doc.setFontSize(8);
    doc.text(label, margin + 2, y);

    const xSi = margin + 110;
    const xNo = margin + 130;

    doc.rect(xSi - 2, y - 3, 4, 4); 
    doc.rect(xNo - 2, y - 3, 4, 4);

    if (laTiene) {
      doc.text("X", xSi - 1, y);
    } else {
      doc.text("X", xNo - 1, y);
    }
    y += 6;
  }

  // --- 1.- FICHA DE IDENTIFICACIÓN ---
  addSection("1.- FICHA DE IDENTIFICACIÓN");
  
  // Aquí usamos las variables exactas de nuestro types.ts
  addFieldRow([
    { label: "Nombre", value: resumenClinico.nombre },
    { label: "Sexo", value: resumenClinico.sexo },
    { label: "Edad", value: resumenClinico.edad },
    { label: "Teléfono", value: resumenClinico.telefono }
  ]);

  addFieldRow([
    { label: "Facultad o escuela", value: resumenClinico.facultad_escuela },
    { label: "Número de cuenta", value: resumenClinico.numero_cuenta },
    { label: "Fecha y hora de elaboración", value: resumenClinico.fecha_elaboracion }
  ]);

  // --- 2.- MOTIVO DE SOLICITUD ---
  addSection("2.- MOTIVO DE SOLICITUD");
  addField("Motivo", resumenClinico.motivo_solicitud);

  y += 5; 
  // --- 3.- ANTECEDENTES PERSONALES PATOLÓGICOS ---
  addSection("3.- ANTECEDENTES PERSONALES PATOLÓGICOS");

  doc.setFontSize(9);
  doc.setTextColor(0, 60, 113);
  doc.text("Patología", margin + 2, y);
  doc.text("Sí", pageWidth / 2 + 20, y);
  doc.text("No", pageWidth / 2 + 40, y);
  y += 6; 

  // Apuntamos correctamente al objeto anidado antecedentes_patologicos
  addPatologiaRow("Cardiopatias", resumenClinico.antecedentes_patologicos.cardiopatias);
  addPatologiaRow("Hipertensión arterial", resumenClinico.antecedentes_patologicos.hipertension_arterial);
  addPatologiaRow("Diabetes", resumenClinico.antecedentes_patologicos.diabetes);
  addPatologiaRow("Padecimientos endocrinológicos", resumenClinico.antecedentes_patologicos.endocrinologicos);
  addPatologiaRow("Obesidad", resumenClinico.antecedentes_patologicos.obesidad);
  addPatologiaRow("Padecimientos respiratorios", resumenClinico.antecedentes_patologicos.respiratorios);
  addPatologiaRow("Padecimientos neurológicos", resumenClinico.antecedentes_patologicos.neurologicos);
  addPatologiaRow("Padecimientos Psiquiatricos", resumenClinico.antecedentes_patologicos.psiquiatricos);
  addPatologiaRow("Hepatitis", resumenClinico.antecedentes_patologicos.hepatitis);
  addPatologiaRow("Artropatias", resumenClinico.antecedentes_patologicos.artropatias);
  addPatologiaRow("Alcoholismo", resumenClinico.antecedentes_patologicos.alcoholismo);
  addPatologiaRow("Tabaquismo", resumenClinico.antecedentes_patologicos.tabaquismo);
  addPatologiaRow("Uso de drogas ilegales", resumenClinico.antecedentes_patologicos.drogas_ilegales);
  addPatologiaRow("Otras", resumenClinico.antecedentes_patologicos.otras);

  y += 4;

  addField("Alergias", resumenClinico.alergias);
  addField("Inmunizaciones", resumenClinico.inmunizaciones);
  addField("Tipo de sangre", resumenClinico.tipo_sangre);
  addField("En caso de responder “sí” a algún padecimiento, especificar diagnóstico, tiempo de evolución y tratamiento: ", resumenClinico.detalles_tratamiento);
  
  // ... (El resto del código de la Exploración Física, Plan, Pronóstico y Firmas de tu compañero queda intacto)
  addSection("4.- EXPLORACIÓN FÍSICA");

  const x1 = margin + 2;            
  const x2 = pageWidth / 2 + 5;     

  const yInicioSeccion = y; 
  
  doc.setFontSize(8);
  doc.setTextColor(0, 60, 113);
  doc.text("SIGNOS VITALES / SOMATOMETRÍA", x1, y);
  y += 5;
  
  doc.setTextColor(60, 60, 60);
  doc.text("FC: __________ lpm", x1, y);

  let yDerecha = yInicioSeccion; 
  doc.setTextColor(0, 60, 113);
  doc.text("ÁREA CARDIOPULMONAR", x2, yDerecha);
  yDerecha += 5;

  const dibujarHallazgo = (label: string, yPos: number) => {
    doc.setTextColor(60, 60, 60);
    doc.text(label, x2, yPos);
    doc.text("Norm [  ]  Alt [  ]", x2 + 45, yPos); 
  };

  dibujarHallazgo("Ruidos Cardiacos", yDerecha);
  dibujarHallazgo("Campos Pulmonares", yDerecha + 5);
  dibujarHallazgo("Soplos / Arritmias", yDerecha + 10);
  
  yDerecha += 20;

  doc.setTextColor(0, 60, 113);
  doc.text("PIEL Y ANEXOS", x2, yDerecha);
  yDerecha += 5;
  dibujarHallazgo("Color / Hidratación", yDerecha);
  dibujarHallazgo("Lesiones / Micosis", yDerecha + 5);

  y = Math.max(y + 35, yDerecha + 10);

  addSection("5.- PLAN");
  doc.setDrawColor(180, 180, 180);
  doc.rect(margin, y, contentWidth, 25); 
  y += 30; 

  addSection("6.- PRONÓSTICO");
  doc.rect(margin, y, contentWidth, 15); 
  y += 20;

  const posicionFirma = pageHeight - 45; 
  if (y < posicionFirma) y = posicionFirma;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  
  const lineLength = 70;
  doc.line(pageWidth / 2 - (lineLength / 2), y, pageWidth / 2 + (lineLength / 2), y);
  
  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(40, 40, 40);
  doc.text("NOMBRE, CÉDULA PROFESIONAL Y FIRMA DEL MÉDICO", pageWidth / 2, y, { align: "center" });

  const footerY = pageHeight - 10;
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.2);
  doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text("Documento generado por sistema de asistente preclínico UNAM", margin, footerY);
  doc.text("Página 1 de 1", pageWidth - margin, footerY, { align: "right" });

  let nombreDescarga = resumenClinico.nombre || "Paciente";
  nombreDescarga = nombreDescarga.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]/g, "");
  const fecha = new Date().toISOString().split("T")[0];
  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Historia_Clinica_${nombreDescarga}_${fecha}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}