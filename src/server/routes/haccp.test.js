import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import haccpRoutes from './haccp.js';

// Mock the database module
vi.mock('../config/database.js', () => {
  const mockDatabase = {
    query: async (query, params) => {
      console.log('Mock DB Query:', query, params);
      if (query.includes('SELECT')) {
        return { rows: [] };
      }
      if (query.includes('INSERT')) {
        return { rows: [{ id: 1, ...params }] };
      }
      if (query.includes('UPDATE')) {
        return { rows: [{ id: params[params.length - 1], ...params }] };
      }
      if (query.includes('DELETE')) {
        return { rows: [] };
      }
      return { rows: [] };
    },
    run: async (query, params) => {
      return { rows: [] };
    },
    get: async (query, params) => {
      return { rows: [] };
    },
    all: async (query, params) => {
      return { rows: [] };
    }
  };
  return { default: mockDatabase };
});

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.user = { id: 1, role: 'admin' };
  next();
});
app.use('/api/haccp', haccpRoutes);

describe('HACCP Routes', () => {
  describe('Training Records', () => {
    it('should get training records', async () => {
      const res = await request(app).get('/api/haccp/training-records');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toEqual([]);
    });

    it('should create a new training record', async () => {
      const newRecord = {
        employee_id: 1,
        training_topic: 'Food Safety',
        training_type: 'Online',
        training_date: '2025-10-27T10:00:00.000Z',
        duration_hours: 1.5,
        completion_status: 'completed',
      };
      const res = await request(app)
        .post('/api/haccp/training-records')
        .send(newRecord);
      expect(res.statusCode).toEqual(201);
    });

    it('should update a training record', async () => {
      const updatedRecord = {
        employee_id: 1,
        training_topic: 'Advanced Food Safety',
        training_type: 'In-person',
        training_date: '2025-10-28T10:00:00.000Z',
        duration_hours: 2,
        completion_status: 'completed',
      };
      const res = await request(app)
        .put('/api/haccp/training-records/1')
        .send(updatedRecord);
      expect(res.statusCode).toEqual(200);
    });

    it('should delete a training record', async () => {
      const res = await request(app).delete('/api/haccp/training-records/1');
      expect(res.statusCode).toEqual(204);
    });
  });
});
