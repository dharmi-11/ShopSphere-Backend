import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      name: 'ShopSphere Backend',
      status: 'ok',
      timestamp: new Date().toISOString(),
      docs: '/api/docs',
    };
  }
}
