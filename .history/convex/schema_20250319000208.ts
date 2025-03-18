import { defineSchema, defineTable } from "convex/server";
import {v} from "convex/values";
import 

const schema = defineSchema({
    tasks:defineTable({
        completed:v.boolean(),
    }),
})

export default schema;