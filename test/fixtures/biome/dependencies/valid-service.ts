import type { Contract } from "./contract.ts";
import { AppError } from "#shared/errors.ts";
import { readFile } from "node:fs";
import { readFile as readFileAsync } from "node:fs/promises";
import { dirname } from "path";

export type { Contract };

export { AppError, readFile, readFileAsync, dirname };
