import fs from "fs";
import path from "path";
import {swaggerSpec} from "../documentation/swaggerConfig";

const outputPath = path.join(__dirname, "../documentation/swagger.json");

fs.writeFileSync(outputPath, JSON.stringify(swaggerSpec, null, 2));

console.log("✅ Swagger JSON generado correctamente en:", outputPath);
