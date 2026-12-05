import { PDFDocument, StandardFonts } from 'pdf-lib';
import { form2551Q } from '@/config/pdfFieldMaps/form2551Q';
import { form1702Q } from '@/config/pdfFieldMaps/form1702Q';
import { form1701Q } from '@/config/pdfFieldMaps/form1701Q';
import { calculateTax, type FormCode, type TaxInputs } from './engine';
import type { ProfileInput } from '@/features/workspace/schema';
import { TEST_MODE } from '@/config/appConfig';
export function formValues(form:FormCode,profile:ProfileInput,input:TaxInputs,quarter:number,year:number){
 const result=calculateTax(form,profile,input); const name=(profile.business_name||'').toUpperCase();const address=(profile.address||'').toUpperCase();const tin=profile.tin||'';const rdo=profile.rdo_code||'';
 const values:Record<string,string|number>={...input,...result,tin:tin.replaceAll('-',''),businessName:name.slice(0,90),businessName2:name.slice(90),address:address.slice(0,90),address2:address.slice(90),rdoCode:rdo,year:`12 / ${year}`,calendar:'X',fiscal:'',notAmended:'X',noTaxRelief:'X',graduatedOption:'X',itemized:'X',normalAtc:result.regularTax>=result.mcit?'IC 010':'',mcitAtc:result.mcit>result.regularTax?'X':'',page2Name:name,page2Tin:tin,atc:'PT 010',grossReceipts:result.sales,percentageRate:3,corporateRate:result.corporateRate*100,creditableTax:input.credits,totalAmountPayable:result.balance,scheduleTax:result.taxDue,scheduleTotal:result.taxDue,scheduleCredits:result.credits,totalGrossIncome:result.grossIncome,cumulativeGrossIncome:result.grossIncome+input.priorGrossIncome,mcitTotal:result.mcit,balanceNormal:result.taxDue,aggregateTax:result.taxDue,quarter,yearValue:year};
 for(let q=1;q<=4;q++){values[`quarter${q}`]=quarter===q?'X':'';values[`quarterGross${q}`]=q===quarter?result.grossIncome:q===1?input.priorGrossIncome:0}
 for(const k of ['zeroAmended','zeroOtherCredit','zeroSurcharge','zeroInterest','zeroCompromise','zeroPenalties','zeroExcessMcit','zeroSpecial','zeroOtherIncome','zeroPriorExcess','zeroPriorMcit','zeroPriorWithheld'])values[k]=0;
 return values;
}
export async function generatePdf(form:FormCode,profile:ProfileInput,input:TaxInputs,quarter:number,year:number,debug=false){
 if(form==='1701Q'){
  if(!TEST_MODE)throw new Error('TODO: The official BIR 1701Q template was not attached. PDF generation is unavailable.');
  const doc=await PDFDocument.create();const page=doc.addPage([612,792]);const font=await doc.embedFont(StandardFonts.Helvetica);
  const vals=formValues(form,profile,input,quarter,year);
  const lines=[`BIR Form 1701Q (TEST MODE PLACEHOLDER - official template not attached)`,`Period: Q${quarter} ${year}`,`Business: ${profile.business_name||'(blank)'}`,`TIN: ${profile.tin||'(blank)'}  RDO: ${profile.rdo_code||'(blank)'}`,`Gross Sales: ${Number(vals['grossReceipts']??0).toFixed(2)}`,`Tax Due: ${Number(vals['scheduleTax']??0).toFixed(2)}`,`Credits: ${Number(vals['scheduleCredits']??0).toFixed(2)}`,`Total Payable: ${Number(vals['totalAmountPayable']??0).toFixed(2)}`];
  lines.forEach((l,i)=>page.drawText(l,{x:50,y:730-i*24,size:11,font}));
  doc.setTitle(`BIR 1701Q Q${quarter} ${year}`);return doc.save();
 }
 if(!TEST_MODE&&quarter===4&&form!=='2551Q')throw new Error('Q4 requires an annual income tax return, not this quarterly form.');
 const response=await fetch(`/templates/BIR-${form}-template.pdf`);if(!response.ok)throw new Error('The official template could not be loaded.');
 const pdf=await PDFDocument.load(await response.arrayBuffer());const font=await pdf.embedFont(StandardFonts.Helvetica);const maps={ '2551Q':form2551Q,'1702Q':form1702Q,'1701Q':form1701Q };const map=maps[form];const values=formValues(form,profile,input,quarter,year);
 for(const [key,entry] of Object.entries(map)){
  const value=values[key];if(value===undefined||value==='')continue;
  const text=typeof value==='number'?value.toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2}):value;
  if(entry.fieldName){pdf.getForm().getTextField(entry.fieldName).setText(text);continue}
  const page=pdf.getPages()[entry.page];if(!page)continue;
  const safe=text.replace(/[^\x20-\x7E\xA0-\xFF]/g,'?');
  if(entry.positions){const digits=safe.replace(/\D/g,'');entry.positions.forEach((x,i)=>{const digit=digits[i];if(digit)page.drawText(digit,{x,y:entry.y,size:entry.fontSize,font})});}
  else{let size=entry.fontSize;while(font.widthOfTextAtSize(safe,size)>entry.width&&size>5)size-=.25;let trimmed=safe;while(font.widthOfTextAtSize(trimmed,size)>entry.width&&trimmed.length>0)trimmed=trimmed.slice(0,-1);const x=entry.align==='right'?entry.x+entry.width-font.widthOfTextAtSize(trimmed,size):entry.x;page.drawText(trimmed,{x,y:entry.y,size,font})}
  if(debug)page.drawText(`${key} (${entry.x},${entry.y})`,{x:entry.x,y:entry.y+9,size:4,font});
 }
 pdf.getForm().flatten();pdf.setTitle(`BIR ${form} Q${quarter} ${year} — ${profile.business_name}`);return pdf.save();
}
export function downloadBlob(content:Blob,filename:string){const url=URL.createObjectURL(content);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
export function exportValues(values:Record<string,string|number>,format:'json'|'csv',filename:string){
 const quote=(v:unknown)=>`"${String(v).replaceAll('"','""')}"`;
 const content=format==='json'?JSON.stringify(values,null,2):'field,value\r\n'+Object.entries(values).map(([k,v])=>`${quote(k)},${quote(v)}`).join('\r\n');downloadBlob(new Blob([content],{type:format==='json'?'application/json':'text/csv'}),`${filename}.${format}`);
}
