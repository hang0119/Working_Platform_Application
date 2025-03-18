import { defineSchema, defineTable } from "convex/server";
import {v}

const schema = defineSchema({
    tasks:defineTable({
        completed:v.boolean(),
    }),
})

export default SchemaDefinition;