import { defineSchema, defineTable } from "convex/server";
import {v} from ""

const schema = defineSchema({
    tasks:defineTable({
        completed:v.boolean(),
    }),
})

export default SchemaDefinition;