// ملف Excel بسيط بدون مكتبات ثقيلة
import {zipSync,strToU8} from 'fflate';
const x=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col=i=>String.fromCharCode(65+i);
const cell=(v,r,c,head)=>{const a=col(c)+r;
 if(typeof v==='number')return`<c r="${a}" s="2"><v>${v}</v></c>`;
 return`<c r="${a}" t="inlineStr"${head?' s="1"':''}><is><t xml:space="preserve">${x(v)}</t></is></c>`};
const sheet=s=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r,i)=>`<row r="${i+1}">${r.map((v,c)=>cell(v,i+1,c,!i)).join('')}</row>`).join('')}</sheetData></worksheet>`;
export function xlsx(sheets){
 const f={},add=(p,s)=>f[p]=strToU8(s),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/';
 const M='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 add('[Content_Types].xml',H+`<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${M}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${M}styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${M}worksheet+xml"/>`).join('')}</Types>`);
 add('_rels/.rels',H+`<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
 add('xl/workbook.xml',H+`<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${sheets.map((s,i)=>`<sheet name="${x(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`);
 add('xl/_rels/workbook.xml.rels',H+`<Relationships xmlns="${P}relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId99" Type="${R}/styles" Target="styles.xml"/></Relationships>`);
 add('xl/styles.xml',H+`<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCEB9A"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="4" applyNumberFormat="1"/></cellXfs></styleSheet>`);
 sheets.forEach((s,i)=>add(`xl/worksheets/sheet${i+1}.xml`,sheet(s)));
 return zipSync(f)}
