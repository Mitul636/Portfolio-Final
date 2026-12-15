export type CmsFieldType =
  | "text"
  | "textarea"
  | "url"
  | "email"
  | "date"
  | "number"
  | "checkbox"
  | "select"
  | "json"
  | "relation"
  | "multi-relation"
  | "avatar";

export interface CmsRelationFilter {
  column: string;
  operator: "eq" | "like";
  value: string;
}

export interface CmsRelationPreview {
  bucketField: string;
  pathField: string;
}

export interface CmsRelationDefinition {
  table: string;
  valueField: string;
  labelField: string;
  linkTable?: string;
  linkSourceField?: string;
  linkTargetField?: string;
  filters?: CmsRelationFilter[];
  preview?: CmsRelationPreview;
}

export interface CmsFieldOption {
  label: string;
  value: string;
}

export interface CmsFieldDefinition {
  name: string;
  label: string;
  type: CmsFieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: CmsFieldOption[];
  relation?: CmsRelationDefinition;
  rows?: number;
  defaultValue?: string | number | boolean;
}

export interface CmsModuleConfig {
  slug: string;
  label: string;
  table: string;
  titleField: string;
  description: string;
  fields: CmsFieldDefinition[];
  publicationField?: "publication_status" | "is_public" | "is_published";
  orderField?: string;
  singleton?: boolean;
  searchableFields?: string[];
  previewType?: string;
}
