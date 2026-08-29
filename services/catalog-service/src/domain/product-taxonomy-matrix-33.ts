/**
 * Product Taxonomy & Category Matrix Module 33
 * Enterprise E-Commerce Catalog & Attribute Management
 */

export interface TaxonomyCategoryNode_33 {
  categoryId: string;
  categoryName: string;
  slug: string;
  parentCategoryId?: string;
  childCategoryIds: string[];
  depthLevel: number;
  attributeSchema: Array<{
    attributeKey: string;
    attributeName: string;
    dataType: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'ENUM';
    isRequired: boolean;
    allowedValues?: string[];
  }>;
}

export class ProductTaxonomyManager_33 {
  private categoryTree = new Map<string, TaxonomyCategoryNode_33>();

  constructor() {
    this.seedCategoryTree();
  }

  private seedCategoryTree() {
    const rootNode: TaxonomyCategoryNode_33 = {
      categoryId: 'cat_root_001',
      categoryName: 'All Products Catalog',
      slug: 'root',
      childCategoryIds: ['cat_electronics_001', 'cat_apparel_001', 'cat_home_001'],
      depthLevel: 0,
      attributeSchema: []
    };

    const electronicsNode: TaxonomyCategoryNode_33 = {
      categoryId: 'cat_electronics_001',
      categoryName: 'Consumer Electronics & Computing',
      slug: 'electronics',
      parentCategoryId: 'cat_root_001',
      childCategoryIds: ['cat_laptops_001', 'cat_audio_001'],
      depthLevel: 1,
      attributeSchema: [
        { attributeKey: 'brand', attributeName: 'Manufacturer Brand', dataType: 'STRING', isRequired: true },
        { attributeKey: 'warrantyMonths', attributeName: 'Warranty Period (Months)', dataType: 'NUMBER', isRequired: true },
        { attributeKey: 'powerConsumptionWatts', attributeName: 'Power Usage (Watts)', dataType: 'NUMBER', isRequired: false }
      ]
    };

    this.categoryTree.set(rootNode.categoryId, rootNode);
    this.categoryTree.set(electronicsNode.categoryId, electronicsNode);
  }

  getCategory(id: string): TaxonomyCategoryNode_33 | null {
    return this.categoryTree.get(id) || null;
  }

  validateProductAttributes(categoryId: string, attributes: Record<string, any>): { isValid: boolean; missingFields: string[] } {
    const node = this.getCategory(categoryId);
    if (!node) return { isValid: true, missingFields: [] };

    const missingFields: string[] = [];
    for (const schema of node.attributeSchema) {
      if (schema.isRequired && (attributes[schema.attributeKey] === undefined || attributes[schema.attributeKey] === null)) {
        missingFields.push(schema.attributeName);
      }
    }

    return {
      isValid: missingFields.length === 0,
      missingFields
    };
  }
}
