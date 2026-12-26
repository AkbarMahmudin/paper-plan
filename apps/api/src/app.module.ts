import { Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from './auth.js';
import { db } from './infra/db/database.js';
import { GreetingModule } from './modules/greeting/greeting.module.js';
import { MailersModule } from './infra/mailers/mailers.module.js';
import { UserAuthModule } from './modules/auth/auth.module.js';
import { FileStorageModule } from './modules/file-storage/file-storage.module.js';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { SourceModule } from './modules/source/source.module.js';
import { CategoryModule } from './modules/category/category.module.js';
import { TransferModule } from './modules/transfer/transfer.module.js';
import { BudgetModule } from './modules/budget/budget.module.js';
import { TransactionModule } from './modules/transaction/transaction.module.js';
import { RecurringModule } from './modules/recurring/recurring.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DrizzleModule.forRoot({ db }),
    AuthModule.forRoot({ auth }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60_000,
          limit: 10,
        },
      ],
    }),
    MailersModule,
    UserAuthModule,
    GreetingModule,
    FileStorageModule,
    SourceModule,
    CategoryModule,
    TransferModule,
    BudgetModule,
    TransactionModule,
    RecurringModule,
  ],
})
export class AppModule {}
