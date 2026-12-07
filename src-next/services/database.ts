/**
 * 数据库服务 - MySQL 连接和查询
 */

import mysql from 'mysql2/promise';

export class Database {
  private pool: mysql.Pool | null = null;

  async connect() {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      throw new Error('DATABASE_URL is not set');
    }

    this.pool = mysql.createPool(connectionString);

    // 测试连接
    const conn = await this.pool.getConnection();
    await conn.ping();
    conn.release();

    console.log('Database connected successfully');
  }

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    if (!this.pool) {
      throw new Error('Database not connected');
    }

    const [rows] = await this.pool.query(sql, params);
    return rows as T[];
  }

  async queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] || null;
  }

  async execute(sql: string, params?: any[]): Promise<mysql.ResultSetHeader> {
    if (!this.pool) {
      throw new Error('Database not connected');
    }

    const [result] = await this.pool.execute(sql, params);
    return result as mysql.ResultSetHeader;
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
    }
  }
}