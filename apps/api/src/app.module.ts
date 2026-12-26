import { Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from './auth';
import { db } from './infra/db/database';
import { GreetingModule } from './modules/greeting/greeting.module';
import { MailersModule } from './infra/mailers/mailers.module';
import { UserAuthModule } from './modules/auth/auth.module';
import { FileStorageModule } from './modules/file-storage/file-storage.module';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { SourceModule } from './modules/source/source.module';
import { CategoryModule } from './modules/category/category.module';
import { TransferModule } from './modules/transfer/transfer.module';
import { BudgetModule } from './modules/budget/budget.module';
import { TransactionModule } from './modules/transaction/transaction.module';
import { RecurringModule } from './modules/recurring/recurring.module';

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
