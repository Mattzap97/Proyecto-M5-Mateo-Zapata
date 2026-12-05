"use strict";
/*====================================================================================================================================================
                                            TESTS DE VALIDACIÓN DE SCHEMAS
======================================================================================================================================================*/
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const schemas_1 = require("../src/schemas/schemas");
//==================================== TEST PARA CREATE REPOSITORY ======================================
(0, vitest_1.describe)("createRepositoryInputSchema", () => {
    (0, vitest_1.it)("Debe aceptar un repositorio válido", () => {
        const result = schemas_1.createRepositoryInputSchema.safeParse({
            name: "mi-repositorio",
            description: "Proyecto de prueba"
        });
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)("Debe rechazar nombres con caracteres no permitidos", () => {
        const result = schemas_1.createRepositoryInputSchema.safeParse({
            name: "Mi_repositorio!",
            description: "Proyecto de prueba"
        });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
});
//========================================= TEST PARA CREATE ISSUE ============================================
(0, vitest_1.describe)("createIssueInputSchema", () => {
    (0, vitest_1.it)("Debe aceptar un issue válido", () => {
        const result = schemas_1.createIssueInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            title: "Error en login",
            body: "Descripción del problema"
        });
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)("Debe rechazar un issue sin título", () => {
        const result = schemas_1.createIssueInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            title: " ",
            body: "descripción del problema"
        });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
});
//======================================= TEST PARA LIST REPOSITORIES =======================================
(0, vitest_1.describe)("listRepositoriesInputSchema", () => {
    (0, vitest_1.it)("Debe aceptar un objeto vacío", () => {
        const result = schemas_1.listRepositoriesInputSchema.safeParse({});
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)("Debe rechazar propiedades adicionales", () => {
        const result = schemas_1.listRepositoriesInputSchema.safeParse({
            owner: "Mateo-Zapata"
        });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
});
//======================================== TEST PARA CREATE COMMIT ===========================================
(0, vitest_1.describe)("createCommitInputSchema", () => {
    (0, vitest_1.it)("Debe aceptar un commit válido", () => {
        const result = schemas_1.createCommitInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            path: "src/index.ts",
            message: "feat: Falta agregar funcionalidad",
            content: "console.log('Hola mundo')",
            branch: "main"
        });
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)("Debe rechazar rutas que intenten salir del repositorio", () => {
        const result = schemas_1.createCommitInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            path: "../secret.txt",
            message: "test",
            content: "contenido"
        });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
});
//===================================== TEST PARA LIST ISSUES ========================================
(0, vitest_1.describe)("listIssuesInputSchema", () => {
    (0, vitest_1.it)("Debe aceptar el máximo de 100 resultados", () => {
        const result = schemas_1.listIssuesInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            perPage: 100
        });
        (0, vitest_1.expect)(result.success).toBe(true);
    });
    (0, vitest_1.it)("Debe rechazar más de 100 resultados", () => {
        const result = schemas_1.listIssuesInputSchema.safeParse({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            perPage: 101
        });
        (0, vitest_1.expect)(result.success).toBe(false);
    });
});
//# sourceMappingURL=tools.test.js.map