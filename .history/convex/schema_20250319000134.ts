import { defineSchema, defineTable } from "convex/server";
import 

const schema = defineSchema({
    tasks:defineTable({
        completed:v.boolean(),
    }),
})

export default SchemaDefinition;