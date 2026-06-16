import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import initSqlJs from 'sql.js';

function isTrue(value?: string) {
  return value === 'true';
}

export function createTypeOrmOptions(
  configService: ConfigService,
): TypeOrmModuleOptions {
  const databaseType = configService.get<string>('DB_TYPE', 'postgres');

  if (databaseType === 'sqljs') {
    return {
      type: 'sqljs',
      driver: initSqlJs,
      location: ':memory:',
      autoSave: false,
      dropSchema: true,
      synchronize: true,
      autoLoadEntities: true,
    };
  }

  const databaseUrl = configService.get<string>('DATABASE_URL');
  const sslEnabled = isTrue(configService.get<string>('DATABASE_SSL'));
  const synchronize =
    isTrue(configService.get<string>('DB_SYNCHRONIZE')) ||
    configService.get<string>('NODE_ENV') !== 'production';

  return {
    type: 'postgres',
    url: databaseUrl,
    host: configService.get<string>('DATABASE_HOST', 'localhost'),
    port: Number(configService.get<string>('DATABASE_PORT', '5432')),
    username: configService.get<string>('DATABASE_USER', 'postgres'),
    password: configService.get<string>('DATABASE_PASSWORD', 'postgres'),
    database: configService.get<string>('DATABASE_NAME', 'shopsphere'),
    autoLoadEntities: true,
    synchronize,
    ssl: sslEnabled ? { rejectUnauthorized: false } : false,
  };
}
