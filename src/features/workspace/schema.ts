import { z } from 'zod';
import { TEST_MODE } from '@/config/appConfig';
export const profileSchema = TEST_MODE
  ? z.object({
      business_name: z.string().max(160).default(''),
      address: z.string().max(250).default(''),
      rdo_code: z.string().max(10).default(''),
      tin: z.string().max(30).default(''),
      taxpayer_type: z.enum(['sole', 'corporation']).default('sole'),
      tax_option: z.enum(['graduated', 'eight']).default('graduated'),
      vat_registered: z.boolean().default(false),
      small_corporation: z.boolean().default(false),
    })
  : z.object({
      business_name: z.string().trim().min(2).max(160),
      address: z.string().trim().min(5).max(250),
      rdo_code: z.string().regex(/^\d{3}$/, 'Use a 3-digit RDO code'),
      tin: z.string().regex(/^\d{3}-\d{3}-\d{3}-\d{3}$/, 'Use 000-000-000-000'),
      taxpayer_type: z.enum(['sole', 'corporation']),
      tax_option: z.enum(['graduated', 'eight']),
      vat_registered: z.boolean(),
      small_corporation: z.boolean(),
    });
export type ProfileInput = z.infer<typeof profileSchema>;
const amount = z.number().finite().min(0).max(1e12);
export const taxInputSchema = z.object({month1:amount,month2:amount,month3:amount,expenses:amount,costOfSales:amount,priorSales:amount,priorTaxableIncome:amount,priorGrossIncome:amount,priorPayments:amount,credits:amount});
export const periodSchema = z.object({quarter:z.number().int().min(1).max(4),year:z.number().int().min(2018).max(2100)});
export const filingSchema = periodSchema.extend({form:z.enum(['2551Q','1701Q','1702Q']),inputs:taxInputSchema,status:z.enum(['Draft','Generated','Filed'])});
