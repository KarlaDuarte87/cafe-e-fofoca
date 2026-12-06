/**
 * 1) Salve este arquivo no Apps Script
 * 2) Implantar → Gerenciar implantações → ✏️ Editar (ou Nova implantação)
 *    - Executar como: Eu
 *    - Quem tem acesso: Qualquer pessoa
 * 3) Implantar
 * 4) Se a URL mudar, atualize js/config.js → googleScriptUrl
 *
 * Aba: Confirmacoes
 * Colunas: Data | Lady | Resposta | Detalhe | User Agent
 *
 * O site envia por GET:
 *   .../exec?lady=Lady%20Karla&answer=yes&slug=karla
 */

const SPREADSHEET_ID = "18sYe0t5N3be8iq_udv7K3qs3rodm7fI-RG2_7hfqrCs";
const SHEET_NAME = "Confirmacoes";

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const lady = String(params.lady || params.name || "").trim();
    const answer = String(params.answer || "").trim().toLowerCase();
    const slug = String(params.slug || "").trim();

    // Health check (sem lady/answer)
    if (!lady || !answer) {
      getOrCreateSheet_();
      return json_({
        ok: true,
        message: "Jantar & Fofoca RSVP ativo.",
        spreadsheetId: SPREADSHEET_ID,
      });
    }

    const sheet = getOrCreateSheet_();
    const detail =
      answer === "yes"
        ? "Sim — aceita com o maior prazer"
        : answer === "no"
          ? "Não — lamenta declinar"
          : answer;

    sheet.appendRow([
      new Date(),
      lady,
      answer,
      detail,
      slug || String(params.ua || "").slice(0, 200),
    ]);

    return json_({ ok: true, lady: lady, answer: answer });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// Mantido por compatibilidade, se algum cliente ainda POSTar JSON
function doPost(e) {
  try {
    const raw = e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(raw);
    return doGet({
      parameter: {
        lady: data.lady || data.name || "",
        answer: data.answer || "",
        slug: data.slug || "",
        ua: data.userAgent || "",
      },
    });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["Data", "Lady", "Resposta", "Detalhe", "User Agent"]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
