import { z } from 'zod';
import { LoginBody, User } from './auth.js';
import { Budget, CreateBudgetBody, ListBudgetsQuery, UpdateBudgetBody } from './budgets.js';
import {
  Category,
  CreateCategoryBody,
  ListCategoriesQuery,
  UpdateCategoryBody,
} from './categories.js';
import { IdParams, RemoveResult, data, list, paginated } from './common.js';
import { DashboardSummary } from './dashboard.js';
import {
  AllocationBody,
  CreateGoalBody,
  Goal,
  PurchaseGoalBody,
  PurchaseGoalResult,
  UpdateGoalBody,
} from './goals.js';
import { ListNotificationsQuery, Notification } from './notifications.js';
import {
  ApproveOccurrenceBody,
  ApproveOccurrenceResult,
  CreateRecurringRuleBody,
  ListOccurrencesQuery,
  RecurringOccurrence,
  RecurringRule,
  UpdateRecurringRuleBody,
} from './recurring.js';
import { MonthlyReport, MonthlyReportQuery } from './reports.js';
import { Cycle, Settings, UpdateSettingsBody } from './settings.js';
import { CreateSourceBody, ListSourcesQuery, Source, UpdateSourceBody } from './sources.js';
import {
  CreateTransactionBody,
  ListTransactionsQuery,
  PreviewTransactionBody,
  Transaction,
  TransactionPreview,
  TransactionResult,
  UpdateTransactionBody,
} from './transactions.js';
import {
  CreateTransferBody,
  ListTransfersQuery,
  Transfer,
  UpdateTransferBody,
} from './transfers.js';
import { greetingQuerySchema, greetingSchema } from './greeting.js';

export interface Endpoint {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** Relatif terhadap API_PREFIX. */
  path: string;
  params?: z.ZodType;
  query?: z.ZodType;
  body?: z.ZodType;
  /** `null` = 204 No Content. */
  response: z.ZodType | null;
  public?: boolean;
}

const id = IdParams;
const removed = data(RemoveResult);

export const endpoints = {
  // EXAMPLE
  greeting: {
    method: 'GET',
    path: '/greetings',
    query: greetingQuerySchema,
    response: data(greetingSchema),
    public: true,
  },

  'auth.login': {
    method: 'POST',
    path: '/auth/login',
    body: LoginBody,
    response: data(User),
    public: true,
  },
  'auth.logout': { method: 'POST', path: '/auth/logout', response: null },
  'auth.me': { method: 'GET', path: '/auth/me', response: data(User) },

  'settings.get': { method: 'GET', path: '/settings', response: data(Settings) },
  'settings.update': {
    method: 'PATCH',
    path: '/settings',
    body: UpdateSettingsBody,
    response: data(Settings),
  },

  'sources.list': {
    method: 'GET',
    path: '/sources',
    query: ListSourcesQuery,
    response: list(Source),
  },
  'sources.create': {
    method: 'POST',
    path: '/sources',
    body: CreateSourceBody,
    response: data(Source),
  },
  'sources.update': {
    method: 'PATCH',
    path: '/sources/:id',
    params: id,
    body: UpdateSourceBody,
    response: data(Source),
  },
  'sources.remove': { method: 'DELETE', path: '/sources/:id', params: id, response: removed },

  'transfers.list': {
    method: 'GET',
    path: '/transfers',
    query: ListTransfersQuery,
    response: paginated(Transfer),
  },
  'transfers.create': {
    method: 'POST',
    path: '/transfers',
    body: CreateTransferBody,
    response: data(Transfer),
  },
  'transfers.update': {
    method: 'PATCH',
    path: '/transfers/:id',
    params: id,
    body: UpdateTransferBody,
    response: data(Transfer),
  },
  'transfers.remove': { method: 'DELETE', path: '/transfers/:id', params: id, response: null },

  'categories.list': {
    method: 'GET',
    path: '/categories',
    query: ListCategoriesQuery,
    response: paginated(Category),
  },
  'categories.detail': {
    method: 'GET',
    path: '/categories/:id',
    response: data(Category),
  },
  'categories.create': {
    method: 'POST',
    path: '/categories',
    body: CreateCategoryBody,
    response: data(Category),
  },
  'categories.update': {
    method: 'PATCH',
    path: '/categories/:id',
    params: id,
    body: UpdateCategoryBody,
    response: data(Category),
  },
  'categories.remove': { method: 'DELETE', path: '/categories/:id', params: id, response: removed },

  'transactions.list': {
    method: 'GET',
    path: '/transactions',
    query: ListTransactionsQuery,
    response: paginated(Transaction),
  },
  'transactions.create': {
    method: 'POST',
    path: '/transactions',
    body: CreateTransactionBody,
    response: TransactionResult,
  },
  'transactions.update': {
    method: 'PATCH',
    path: '/transactions/:id',
    params: id,
    body: UpdateTransactionBody,
    response: TransactionResult,
  },
  'transactions.remove': {
    method: 'DELETE',
    path: '/transactions/:id',
    params: id,
    response: null,
  },
  'transactions.preview': {
    method: 'POST',
    path: '/transactions/preview',
    body: PreviewTransactionBody,
    response: data(TransactionPreview),
  },

  'recurringRules.list': { method: 'GET', path: '/recurring-rules', response: list(RecurringRule) },
  'recurringRules.create': {
    method: 'POST',
    path: '/recurring-rules',
    body: CreateRecurringRuleBody,
    response: data(RecurringRule),
  },
  'recurringRules.update': {
    method: 'PATCH',
    path: '/recurring-rules/:id',
    params: id,
    body: UpdateRecurringRuleBody,
    response: data(RecurringRule),
  },
  'recurringRules.stop': {
    method: 'DELETE',
    path: '/recurring-rules/:id',
    params: id,
    response: null,
  },

  'occurrences.list': {
    method: 'GET',
    path: '/recurring-occurrences',
    query: ListOccurrencesQuery,
    response: paginated(RecurringOccurrence),
  },
  'occurrences.approve': {
    method: 'POST',
    path: '/recurring-occurrences/:id/approve',
    params: id,
    body: ApproveOccurrenceBody,
    response: ApproveOccurrenceResult,
  },
  'occurrences.skip': {
    method: 'POST',
    path: '/recurring-occurrences/:id/skip',
    params: id,
    response: data(RecurringOccurrence),
  },

  'budgets.list': {
    method: 'GET',
    path: '/budgets',
    query: ListBudgetsQuery,
    response: list(Budget),
  },
  'budgets.create': {
    method: 'POST',
    path: '/budgets',
    body: CreateBudgetBody,
    response: data(Budget),
  },
  'budgets.update': {
    method: 'PATCH',
    path: '/budgets/:id',
    params: id,
    body: UpdateBudgetBody,
    response: data(Budget),
  },
  'budgets.remove': { method: 'DELETE', path: '/budgets/:id', params: id, response: null },

  'reports.cycles': { method: 'GET', path: '/reports/cycles', response: list(Cycle) },
  'reports.monthly': {
    method: 'GET',
    path: '/reports/monthly',
    query: MonthlyReportQuery,
    response: data(MonthlyReport),
  },

  'goals.list': { method: 'GET', path: '/goals', response: list(Goal) },
  'goals.create': { method: 'POST', path: '/goals', body: CreateGoalBody, response: data(Goal) },
  'goals.update': {
    method: 'PATCH',
    path: '/goals/:id',
    params: id,
    body: UpdateGoalBody,
    response: data(Goal),
  },
  'goals.remove': { method: 'DELETE', path: '/goals/:id', params: id, response: null },
  'goals.allocate': {
    method: 'POST',
    path: '/goals/:id/allocations',
    params: id,
    body: AllocationBody,
    response: data(Goal),
  },
  'goals.purchase': {
    method: 'POST',
    path: '/goals/:id/purchase',
    params: id,
    body: PurchaseGoalBody,
    response: PurchaseGoalResult,
  },

  'notifications.list': {
    method: 'GET',
    path: '/notifications',
    query: ListNotificationsQuery,
    response: paginated(Notification),
  },
  'notifications.read': {
    method: 'PATCH',
    path: '/notifications/:id/read',
    params: id,
    response: data(Notification),
  },

  'dashboard.summary': {
    method: 'GET',
    path: '/dashboard/summary',
    response: data(DashboardSummary),
  },
} satisfies Record<string, Endpoint>;

export type Endpoints = typeof endpoints;
export type EndpointKey = keyof Endpoints;

type In<K extends EndpointKey, P extends 'params' | 'query' | 'body'> =
  Endpoints[K] extends Record<P, infer S extends z.ZodType> ? z.input<S> : never;

/** Tipe yang dikirim FE. */
export type ParamsOf<K extends EndpointKey> = In<K, 'params'>;
export type QueryOf<K extends EndpointKey> = In<K, 'query'>;
export type BodyOf<K extends EndpointKey> = In<K, 'body'>;
/** Tipe yang diterima FE dan wajib dikembalikan BE. */
export type ResponseOf<K extends EndpointKey> = Endpoints[K]['response'] extends infer S
  ? S extends z.ZodType
    ? z.output<S>
    : void
  : never;

export function buildPath(path: string, params: Record<string, string> = {}): string {
  return path.replace(/:(\w+)/g, (_, key: string) => {
    const value = params[key];
    if (value === undefined) throw new Error(`Parameter path "${key}" belum diisi`);
    return encodeURIComponent(value);
  });
}
