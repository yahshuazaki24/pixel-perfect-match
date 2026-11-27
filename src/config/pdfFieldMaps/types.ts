export interface PdfField { page:number; x:number; y:number; fontSize:number; width:number; align?:'left'|'right'; fieldName?:string; positions?:number[]; }
export type PdfMap=Record<string,PdfField>;
// Coordinates are PDF points with a bottom-left origin. Every template is 612 × 936 points.
export function field(page:number,x:number,top:number,width:number,fontSize=9,align:'left'|'right'='left'):PdfField {return {page,x,y:936-top,fontSize,width,align};}
