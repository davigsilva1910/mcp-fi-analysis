import "dotenv/config"
const BASE_URL = process.env.CAP_URL

import { z } from 'zod'

import { getAnalysisDocuments } from '../providers/capClient.js'
import { dataValidation } from '../services/dataValidation.js'
import ApplyBuilder from '../builders/ApplyBuilder.js';
import { FILTER_MAP, AGGREGATE_MAP, GROUPBY_MAP } from '../builders/filterMapping.js'

import getAlias from '../services/getAlias.js'

export const analisarDocumentos = {
    name: "analisarDocumentos",
    description: "Analisa documentos e retorna informações com base nos filtros passados pelo usuário.",

    input_schema: z.object({
        anoInicial: z.number().int().min(2000),
        anoFinal: z.number().int().min(2000).optional(),
        mesInicial: z.number().int().min(1).max(12).optional(),
        mesFinal: z.number().int().min(1).max(12).optional(),
        diaInicial: z.number().int().min(1).max(31).optional(),
        diaFinal: z.number().int().min(1).max(31).optional(),

        companyCode: z.string().optional(),
        documentType: z.string().optional(),
        itemText: z.string().optional(),
        costCenter: z.string().optional(),
        glAccount: z.string().optional(),
        supplier: z.string().optional(),
        customer: z.string().optional(),
        currency: z.string().optional(),
        accountingDocument: z.string().optional(),
        top: z.number().int().min(1).max(1000).optional(),
        orderby: z.enum([
            "companyCode",
            "fiscalYear",
            "accountingDocument",
            "lineItem",
            "documentType",
            "documentDate",
            "postingDate",
            "itemText",
            "costCenter",
            "glAccount",
            "supplier",
            "customer",
            "currency",
            "amountInDocumentCurrent"
        ]).describe("Campo para ordenação. Deve ser SEMPRE um dos campos desta lista. Nunca utilizar aliases de aggregates.").optional(),
        orderDirection: z.enum([
            "asc",
            "desc"
        ]).default("desc"),
        aggregates: z.array(
            z.object({
                field: z.enum([
                    "amountInDocumentCurrent",
                    "accountingDocument",
                    "lineItem"
                ]),
                func: z.enum([
                    "sum",
                    "average",
                    "min",
                    "max",
                    "$count"
                ]),
                alias: z.string().optional()
            })
        ).optional(),
        groupBy: z.array(z.string()).optional()
    }),

    async execute(args) {
        // console.log("ENTROU NO EXECUTE")
        // console.log(JSON.stringify(args,null,2))
        const { anoInicial, anoFinal, mesInicial, mesFinal, diaInicial, diaFinal, accountingDocument, companyCode, documentType, itemText, costCenter, glAccount, supplier, customer, currency, top } = args;

        const validationDate = await dataValidation(anoInicial, anoFinal, mesInicial, mesFinal, diaInicial, diaFinal);

        const builder = new ApplyBuilder();

        builder
            .postingDateRange(
                validationDate.dataInicio,
                validationDate.dataFim
            )
            .applyFilters(args, FILTER_MAP)
            .applyAggregates(args, AGGREGATE_MAP)
            .applyGroupBy(args, GROUPBY_MAP);

        if (args.orderby) {

            let aliasOrderby = args.orderby;

            if (args.aggregates) {
                const alias = getAlias(
                    args.aggregates,
                    args.orderby
                );

                if (alias) {
                    aliasOrderby = alias;
                }
            }

            builder.order(
                aliasOrderby,
                args.orderDirection
            );
        }

        // if (args.top) {
        //     builder.top(args.top);

        //     if (!args.orderby) {
        //         builder.order("postingDate", "desc");
        //     }

        // }

        if (args.top) {
            builder.top(args.top);

            if (!args.orderby && !args.aggregates?.length && !args.groupBy?.length) {
                builder.order("postingDate", "desc");
            }
        }

        builder.count();

        const query = builder.build();

        const url = `${BASE_URL}${query ? `?${query}` : ""}`;

        console.log(url)

        const result = await getAnalysisDocuments(url);

        return result;
    }
}
