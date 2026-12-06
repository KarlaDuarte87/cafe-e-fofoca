/**
 * 1) Crie uma planilha Google Sheets
 * 2) Extensões → Apps Script → cole este arquivo
 * 3) Implantar → Nova implantação → Tipo: App da Web
 *    - Executar como: Eu
 *    - Quem tem acesso: Qualquer pessoa
 * 4) Copie a URL da implantação e cole em js/config.js → googleScriptUrl
 *
 * Colunas na aba "Confirmacoes" (criada automaticamente):
 * Data | Lady | Resposta | Detalhe | User Agent
 */

const SHEET_NAME = "Confirmacoes";

function doPost(e) {
  try {
    const raw = e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(raw);
    const sheet = getOrCreateSheet_();

    const lady = String(data.lady || data.name || "").trim();
    const answer = String(data.answer || "").trim().toLowerCase();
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
      String(data.userAgent || "").slice(0, 200),
    ]);

    return json_({ ok: true, lady: lady, answer: answer });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json_({
    ok: true,
    message: "Jantar & Fofoca RSVP ativo. Use POST com { lady, answer }.",
  });
}

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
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
