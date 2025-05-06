// src/lib/nuqs.ts
import { setAdapter } from "nuqs";
import { createNextAdapter } from "nuqs/adapters/next";

setAdapter(createNextAdapter());
