namespace mockdatasphere;

entity FAC_GL_DOCUMENT_ITEM {
  key companyCode         : String(4);
  key fiscalYear          : String(4);
  key accountingDocument  : String(10);
  key lineItem            : String(3);

  documentType            : String(2);
  documentDate            : Date;
  postingDate             : Date;
  itemText                : String(255);
  costCenter              : String(20);
  glAccount               : String(10);
  supplier                : String(20);
  customer                : String(20);
  currency                : String(3);
  amountInDocumentCurrent : Decimal(20, 2);
}