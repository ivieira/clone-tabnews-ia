import { describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /", () => {
  test("retorna 200 e mostra a página Em Construção", async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    const h1 = html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1];
    expect(h1).toBe("Em Construção");
  });
});

describe("GET em um endereço que não existe", () => {
  test("retorna 404", async () => {
    const response = await fetch(`${baseUrl}/pagina-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
