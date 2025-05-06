// src/lib/nuqs.ts
"use client";

import { setAdapter } from "nuqs/server"; // ✅ 最新 nuqs 的写法
import { createNextAdapter } from "nuqs/adapters/next";

setAdapter(createNextAdapter());
