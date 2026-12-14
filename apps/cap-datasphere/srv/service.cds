using {mockdatasphere} from '../db/schema.cds';

service MyService {
  entity FAC_GL_DOCUMENT_ITEM as projection on mockdatasphere.FAC_GL_DOCUMENT_ITEM;
}
