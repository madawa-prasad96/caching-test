import { Injectable, Logger } from '@nestjs/common';

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

const DB: Product[] = [
  { id: 1, name: 'Laptop', price: 1200, stock: 50 },
  { id: 2, name: 'Phone', price: 800, stock: 200 },
  { id: 3, name: 'Tablet', price: 600, stock: 100 },
];

@Injectable()
export class ProductsRepository {
  private readonly logger = new Logger(ProductsRepository.name);

  async findById(id: number): Promise<Product | null> {
    await this.simulateDbDelay();
    this.logger.log(`🗄️  DB queried for product ${id}`);
    return DB.find((p) => p.id === id) || null;
  }

  async findAll(): Promise<Product[]> {
    await this.simulateDbDelay();
    this.logger.log('🗄️  DB queried for all products');
    return DB;
  }

  async update(id: number, data: Partial<Product>): Promise<Product | null> {
    await this.simulateDbDelay();
    const index = DB.findIndex((p) => p.id === id);
    if (index === -1) return null;
    DB[index] = { ...DB[index], ...data };
    this.logger.log(`🗄️  DB updated product ${id}`);
    return DB[index];
  }

  private simulateDbDelay(): Promise<void> {
    const delay = Math.floor(Math.random() * 100) + 100;
    return new Promise((resolve) => setTimeout(resolve, delay));
  }
}