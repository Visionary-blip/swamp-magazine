export type LabelOrder = {
  id: string;
  name: string;
  /** SHIP TO, one address line per text line. */
  address: string;
  /** Product slugs in the order, for choosing a model. */
  slugs: string[];
  summary: string;
  stage: string;
};
