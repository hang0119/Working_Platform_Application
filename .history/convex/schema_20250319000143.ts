import { defineSchema, defineTable } from "convex/server";
import {v} from "con"

const schema = defineSchema({
    tasks:defineTable({
        completed:v.boolean(),
    }),
})

export default SchemaDefinition;