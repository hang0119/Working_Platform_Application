import { defineSchema, defineTable } from "convex/server";
import {v} from "convex/"

const schema = defineSchema({
    tasks:defineTable({
        completed:v.boolean(),
    }),
})

export default SchemaDefinition;