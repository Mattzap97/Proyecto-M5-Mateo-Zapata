/*====================================================================================================================================================
                                            TESTS DE VALIDACIÓN DE SCHEMAS
======================================================================================================================================================*/

import { describe, it, expect } from "vitest";

import {
    createRepositoryInputSchema,
    createIssueInputSchema,
    listRepositoriesInputSchema,
    createCommitInputSchema,
    listIssuesInputSchema
} from "../src/schemas/schemas";


//==================================== TEST PARA CREATE REPOSITORY ======================================

describe("createRepositoryInputSchema", () => {

    it("Debe aceptar un repositorio válido", () => {
        const result = createRepositoryInputSchema.safeParse({
            name: "Mi repositorio",
            description: "Proyecto de prueba"
        });

        expect(result.success).toBe(true);
    });


    it("Debe rechazar nombres con caracteres no permitidos", () => {
        const result = createRepositoryInputSchema.safeParse({
            name: "Mi_repositorio!",
            description: "Proyecto de prueba"
        });

        expect(result.success).toBe(false);
    });

});



//========================================= TEST PARA CREATE ISSUE ============================================

describe("createIssueInputSchema", () => {

    it("Debe aceptar un issue válido", () => {
        const result = createIssueInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            title: "Error en login",
            body: "Descripción del problema"
        });

        expect(result.success).toBe(true);
    });

    it("Debe rechazar un issue sin título", () => {
        const result = createIssueInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            title: " ",
            body: "descripción del problema"
        });

        expect(result.success).toBe(false);
    });

});



//======================================= TEST PARA LIST REPOSITORIES =======================================

describe("listRepositoriesInputSchema", () => {

    it("Debe aceptar un objeto vacío", () => {
        const result = listRepositoriesInputSchema.safeParse({});

        expect(result.success).toBe(true);
    });

    it("Debe rechazar propiedades adicionales", () => {
        const result = listRepositoriesInputSchema.safeParse({
            owner: "Mateo-Zapata"
        });

        expect(result.success).toBe(false);
    });

});



//======================================== TEST PARA CREATE COMMIT ===========================================

describe("createCommitInputSchema", () => {

    it("Debe aceptar un commit válido", () => {
        const result = createCommitInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            path: "src/index.ts",
            message: "feat: Falta agregar funcionalidad",
            content: "console.log('Hola mundo')",
            branch: "main"
        });

        expect(result.success).toBe(true);
    });

    it("Debe rechazar rutas que intenten salir del repositorio", () => {
        const result = createCommitInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            path: "../secret.txt",
            message: "test",
            content: "contenido"
        });

        expect(result.success).toBe(false);
    });

});



//===================================== TEST PARA LIST ISSUES ========================================

describe("listIssuesInputSchema", () => {

    it("Debe aceptar el máximo de 100 resultados", () => {
        const result = listIssuesInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            perPage: 100
        });

        expect(result.success).toBe(true);
    });

    it("Debe rechazar más de 100 resultados", () => {
        const result = listIssuesInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            perPage: 101
        });

        expect(result.success).toBe(false);
    });

})