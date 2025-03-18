// convex/getUser.js
import { query } from "convex/server";

export const getUser = query(async (ctx) => {
  // 假设你的用户信息存储在 "users" 表中
  return await ctx.db.query("users").first();
});
