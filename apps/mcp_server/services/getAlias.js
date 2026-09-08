import { AGGREGATE_MAP } from "../builders/filterMapping.js"

function getAlias(aggregatesArgs, orderbyChosen) {
    for (const aggregate of aggregatesArgs) {
        if (orderbyChosen === aggregate.field) {
            for (const [chave, valor] of Object.entries(AGGREGATE_MAP)) {
                if (chave === orderbyChosen) {
                    for (const [funcao, alias] of Object.entries(valor)) {
                        if (funcao === aggregate.func) {
                            return alias
                        }
                    }
                }
            }
        }
    }
}

export default getAlias