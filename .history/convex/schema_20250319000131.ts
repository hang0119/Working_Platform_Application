import { defineSchema, defineTable } from "convex/server";

const schema = defineSchema({
    tasks:defineTable({
        completed:v.boolean(),
    }),
})

export default SchemaDefinition;