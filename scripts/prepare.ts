import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const husky = "node_modules/husky/bin.js";

if (existsSync(husky)) {
	execFileSync(process.execPath, [husky], { stdio: "inherit" });
}
