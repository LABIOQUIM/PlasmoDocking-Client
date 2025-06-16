#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");
require("dotenv").config();

// Lê a variável do .env
const SWAGGER_URL = process.env.NEXT_PUBLIC_API_URL_SWAGGER_JSON;

if (!SWAGGER_URL) {
  console.error("❌ Erro: A variável NEXT_PUBLIC_API_URL_SWAGGER_JSON não está definida no .env");
  process.exit(1);
}

console.log(`🔄 Baixando Swagger JSON de: ${SWAGGER_URL}...`);

const fetchSwaggerJson = (url) => {
  const client = url.startsWith("https") ? https : http;
  client
    .get(url, (res) => {
      let data = "";

      if (res.statusCode !== 200) {
        console.error(`❌ Erro: Falha ao baixar Swagger JSON (Status: ${res.statusCode})`);
        process.exit(1);
      }

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        const filePath = path.join(process.cwd(), "swagger.json");

        fs.writeFileSync(filePath, data);
        console.log(`✅ Swagger JSON salvo em: ${filePath}`);
      });
    })
    .on("error", (err) => {
      console.error("❌ Erro ao buscar Swagger JSON:", err.message);
      process.exit(1);
    });
};

// Executa a função
fetchSwaggerJson(SWAGGER_URL);
