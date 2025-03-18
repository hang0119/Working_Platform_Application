import { defineSchema, defineTable } from "convex/server";
import {v} from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const schema = defineSchema({
    users:defineTable({
        completed:v.boolean(),
    }),
    accounts,
    sessions,
})

export default schema;