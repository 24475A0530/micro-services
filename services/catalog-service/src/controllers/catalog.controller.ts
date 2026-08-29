import { Request, Response } from 'express';
import { CatalogService } from '../services/catalog.service';

export class CatalogController {
  constructor(private catalogService: CatalogService) {}

  getProducts = async (req: Request, res: Response) => {
    try {
      const { category, minPrice, maxPrice, inStock, search, tags } = req.query;
      const filter = {
        category: category as string,
        minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
        inStock: inStock === 'true',
        search: search as string,
        tags: tags ? (tags as string).split(',') : undefined
      };

      const products = await this.catalogService.listProducts(filter);
      res.status(200).json({
        success: true,
        count: products.length,
        data: products,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'CATALOG_FETCH_ERROR', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getProductById = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const product = await this.catalogService.getProductById(id);
      res.status(200).json({
        success: true,
        data: product,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(404).json({
        success: false,
        error: { code: 'PRODUCT_NOT_FOUND', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  createProduct = async (req: Request, res: Response) => {
    try {
      const product = await this.catalogService.createProduct(req.body);
      res.status(201).json({
        success: true,
        data: product,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'PRODUCT_CREATE_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  updateStock = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { delta, reason } = req.body;
      const result = await this.catalogService.updateStock(id, delta, reason || 'Manual Update');
      res.status(200).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'STOCK_UPDATE_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getCategories = async (req: Request, res: Response) => {
    try {
      const categories = await this.catalogService.getCategories();
      res.status(200).json({
        success: true,
        data: categories,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'CATEGORIES_FETCH_ERROR', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };
}
