import { query } from "convex/server";

// 定义用户类型，根据实际情况添加更多字段
export interface User {
  _id: string;
  name: string;
  email: string;
  // 其他用户相关字段
}

export const getUser = query(async (ctx): Promise<User | null> => {
  // 查询 "users" 表中的第一个用户记录
  return await ctx.db.query("users").first();
});
